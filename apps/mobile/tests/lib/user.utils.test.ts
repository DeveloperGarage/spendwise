import {describe, it, expect} from "@jest/globals";
import {replaceCurrentUserDisplayName} from "@/lib/user.utils";

describe('user.utils', () => {
  describe('replaceCurrentUserDisplayName', () => {
    it('should replace the display name of the current user with "You"', () => {
      const users = [
        {id: '1', displayName: 'Alice'},
        {id: '2', displayName: 'Bob'},
        {id: '3', displayName: 'Charlie'},
      ];
      const currentUserId = '2';
      const result = replaceCurrentUserDisplayName(users, currentUserId);
      expect(result).toEqual([
        {id: '1', displayName: 'Alice'},
        {id: '2', displayName: 'You'},
        {id: '3', displayName: 'Charlie'},
      ]);
    });

    it('should not change the display names of other users', () => {
      const users = [
        {id: '1', displayName: 'Alice'},
        {id: '2', displayName: 'Bob'},
        {id: '3', displayName: 'Charlie'},
      ];
      const currentUserId = '4'; // Current user not in the list
      const result = replaceCurrentUserDisplayName(users, currentUserId);
      expect(result).toEqual(users); // Should remain unchanged
    });
  });
});