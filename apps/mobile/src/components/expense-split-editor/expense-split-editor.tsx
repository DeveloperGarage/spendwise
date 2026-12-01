import React, {useEffect, useMemo, useRef, useState} from "react";
import {Pressable, Text, TextInput, View} from "react-native";

import {useTheme} from "@/hooks/use-theme";
import {formatPaise, paiseToRupeeDraft, parseWholeNumber, rupeeDraftToPaise, sanitizeRupeeInput} from "@/lib/money";
import {byMember, splitByWeights, splitEqually} from "@/lib/split";
import {percentTotal, splitInputsValid} from "@/lib/split-validation";
import {percentsFromSplitAmounts, shareWeightsFromAmounts} from "@/lib/expense-prefill";
import {Member, MemberValues} from "@/domain/models/members";
import {ExpenseSplitInitial, SplitMode, SplitValue} from "@/domain/models/expense";
import {createStyles} from "./expense-split-editor.styles";

type ExpenseSplitEditorProps = {
  members: Member[];
  total: number;
  onChange: (value: SplitValue) => void;
  initial?: ExpenseSplitInitial;
  readOnly?: boolean;
};

const SPLIT_MODES: { key: SplitMode; label: string }[] = [
  {key: 'equal', label: 'Equally'},
  {key: 'exact', label: 'Exact'},
  {key: 'shares', label: 'Shares'},
  {key: 'percentage', label: '%'},
];

const SHARES_ERROR = "These amounts can't be expressed as shares. Enter the shares manually.";

/**
 * Lets the user choose how an expense is split and publishes the resolved
 * amounts via `onChange`. Starts on "Equally"; in the edit flow it starts on
 * the saved mode with only that mode's inputs filled. Switching mode fills the
 * new mode's inputs from the current split.
 */
export function ExpenseSplitEditor({members, total, onChange, initial, readOnly}: ExpenseSplitEditorProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [mode, setMode] = useState<SplitMode>('equal');
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [exactInput, setExactInput] = useState<MemberValues>({});
  const [exactDrafts, setExactDrafts] = useState<Record<string, string>>({});
  const [percentInput, setPercentInput] = useState<MemberValues>({});
  const [sharesInput, setSharesInput] = useState<MemberValues>({});
  const [sharesError, setSharesError] = useState<string | null>(null);

  const [loadedInitial, setLoadedInitial] = useState<ExpenseSplitInitial>();

  const fillInputsFor = (target: SplitMode, amountsById: MemberValues) => {
    const ids = Object.keys(amountsById);
    const amounts = ids.map((id) => amountsById[id]);

    if (target === 'exact') {
      setExactInput({...amountsById});
      setExactDrafts({});
    } else if (target === 'percentage') {
      const sum = amounts.reduce((acc, amount) => acc + amount, 0);
      setPercentInput(byMember(ids, percentsFromSplitAmounts(amounts, sum)));
    } else if (target === 'shares') {
      const shares = shareWeightsFromAmounts(amounts);
      setSharesInput(shares ? byMember(ids, shares) : {});
      setSharesError(shares ? null : SHARES_ERROR);
    }
  };

  const isSelected = (memberId: string) => selected[memberId] ?? true;

  const participantIds = members.filter((member) => isSelected(member.id)).map((member) => member.id);


  const value = useMemo<SplitValue>(() => {
    const ids = members.filter((member) => selected[member.id] ?? true).map((member) => member.id);

    let amounts: number[];
    switch (mode) {
      case 'exact':
        amounts = ids.map((id) => exactInput[id] ?? 0);
        break;
      case 'percentage':
        amounts = splitByWeights(total, ids.map((id) => percentInput[id] ?? 0));
        break;
      case 'shares':
        amounts = splitByWeights(total, ids.map((id) => sharesInput[id] ?? 0));
        break;
      default:
        amounts = splitEqually(total, ids.length);
    }

    return {
      splitMode: mode,
      split: ids.map((memberId, index) => ({memberId, amount: amounts[index] ?? 0})),
      inputsValid: splitInputsValid(mode, ids, percentInput, sharesInput),
    };
  }, [members, selected, mode, total, exactInput, percentInput, sharesInput]);

  const percentSum = percentTotal(participantIds, percentInput);
  const shareById: MemberValues = Object.fromEntries(value.split.map((line) => [line.memberId, line.amount]));
  const onChangeRef = useRef(onChange);

  if (initial && initial !== loadedInitial) {
    setLoadedInitial(initial);
    setMode(initial.mode);
    setSelected(initial.selected);
    fillInputsFor(initial.mode, initial.amounts);
  }

  const changeMode = (next: SplitMode) => {
    if (readOnly || next === mode) return;
    fillInputsFor(next, shareById);
    setMode(next);
  };

  const toggleMember = (memberId: string) => {
    setSelected((prev) => ({...prev, [memberId]: !(prev[memberId] ?? true)}));
  };

  const setExact = (memberId: string, text: string) => {
    const clean = sanitizeRupeeInput(text);
    setExactDrafts((prev) => ({...prev, [memberId]: clean}));
    setExactInput((prev) => ({...prev, [memberId]: rupeeDraftToPaise(clean)}));
  };

  const setPercent = (memberId: string, text: string) => {
    setPercentInput((prev) => ({...prev, [memberId]: parseWholeNumber(text)}));
  };

  const setShares = (memberId: string, text: string) => {
    setSharesInput((prev) => ({...prev, [memberId]: parseWholeNumber(text)}));
    setSharesError(null);
  };


  useEffect(() => {
    onChangeRef.current = onChange;
  });
  useEffect(() => {
    onChangeRef.current(value);
  }, [value]);

  const renderShareControl = (member: Member) => {
    if (!isSelected(member.id)) {
      return <Text style={[styles.memberAmount, styles.memberAmountZero]}>{formatPaise(0)}</Text>;
    }

    if (mode === 'exact') {
      return (
        <View style={styles.editWrap}>
          <Text style={styles.editAffix}>₹</Text>
          <TextInput
            style={styles.editInput}
            editable={!readOnly}
            value={exactDrafts[member.id] ?? paiseToRupeeDraft(exactInput[member.id] ?? 0)}
            onChangeText={(text) => setExact(member.id, text)}
            keyboardType="decimal-pad"
            inputMode="decimal"
            placeholder="0"
            placeholderTextColor={theme.textSecondary}
            accessibilityLabel={`Exact amount for ${member.displayName}`}
          />
        </View>
      );
    }

    if (mode === 'shares') {
      return (
        <View style={styles.editWrap}>
          <TextInput
            style={styles.editInput}
            editable={!readOnly}
            value={sharesInput[member.id] ? String(sharesInput[member.id]) : ''}
            onChangeText={(text) => setShares(member.id, text)}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor={theme.textSecondary}
            accessibilityLabel={`Share count for ${member.displayName}`}
          />
          <Text style={styles.editAffix}>shares</Text>
          <Text style={styles.resolvedShare}>{formatPaise(shareById[member.id] ?? 0)}</Text>
        </View>
      );
    }

    if (mode === 'percentage') {
      return (
        <View style={styles.editWrap}>
          <TextInput
            style={styles.editInput}
            editable={!readOnly}
            value={percentInput[member.id] ? String(percentInput[member.id]) : ''}
            onChangeText={(text) => setPercent(member.id, text)}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor={theme.textSecondary}
            accessibilityLabel={`Percentage for ${member.displayName}`}
          />
          <Text style={styles.editAffix}>%</Text>
          <Text style={styles.resolvedShare}>{formatPaise(shareById[member.id] ?? 0)}</Text>
        </View>
      );
    }

    const share = shareById[member.id] ?? 0;
    return (
      <Text style={[styles.memberAmount, share === 0 && styles.memberAmountZero]}>
        {formatPaise(share)}
      </Text>
    );
  };

    return (
    <View>
      <Text style={styles.sectionLabel}>SPLIT</Text>
      <View style={styles.segmentGroup}>
        {SPLIT_MODES.map((item) => {
          const active = mode === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => changeMode(item.key)}
              disabled={readOnly}
              accessibilityRole="button"
              accessibilityState={{selected: active}}
              style={[styles.segment, active && styles.segmentActive]}>
              <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.membersCard}>
        {members.map((member, index) => {
          const checked = isSelected(member.id);
          return (
            <View
              key={member.id}
              style={[styles.memberRow, index > 0 && styles.memberRowDivider]}>
              <Pressable
                onPress={() => !readOnly && toggleMember(member.id)}
                disabled={readOnly}
                accessibilityRole="checkbox"
                accessibilityState={{checked}}
                style={({pressed}) => [styles.memberToggle, pressed && styles.pressed]}>
                <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                  {checked ? <Text style={styles.checkboxCheck}>✓</Text> : null}
                </View>
                <Text style={styles.memberName}>{member.displayName}</Text>
              </Pressable>
              {renderShareControl(member)}
            </View>
          );
        })}
        {mode === 'percentage' ? (
          <Text
            style={[
              styles.totalsHint,
              percentSum !== 100 && styles.totalsHintError,
            ]}>
            Total: {percentSum}% (must be 100%)
          </Text>
        ) : null}
        {mode === 'shares' && sharesError ? (
          <Text style={[styles.totalsHint, styles.totalsHintError]}>{sharesError}</Text>
        ) : null}
      </View>
    </View>
  );
}