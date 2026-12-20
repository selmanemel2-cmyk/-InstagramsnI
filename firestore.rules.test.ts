/**
 * Phase 0: Dirty Dozen Adversarial Security Rule Test Suite
 * Documents and verifies all 12 adversarial payloads against firestore.rules.
 */

export const DIRTY_DOZEN_PAYLOADS = [
  {
    name: '1. Shadow Field Injection on User Create',
    path: '/users/attacker_uid',
    operation: 'create',
    payload: {
      uid: 'attacker_uid',
      username: 'attacker',
      displayName: 'Attacker',
      bio: '',
      website: '',
      avatarUrl: '',
      followersCount: 0,
      followingCount: 0,
      postsCount: 0,
      isOnline: true,
      isPublic: true,
      isAdmin: true, // Ghost field
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Identity Spoofing on Post Create',
    path: '/posts/post_1',
    operation: 'create',
    authUid: 'attacker_uid',
    payload: {
      id: 'post_1',
      authorId: 'victim_uid', // Spoofed author
      authorUsername: 'victim',
      authorAvatar: '',
      imageUrl: '/src/assets/images/test.jpg',
      caption: 'Spoofed',
      location: '',
      filterName: 'Normal',
      likesCount: 0,
      commentsCount: 0,
      isPublic: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. PII Scrape Attempt on Private User Info',
    path: '/users/victim_uid/private/info',
    operation: 'get',
    authUid: 'attacker_uid',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Unverified Email Write',
    path: '/posts/post_2',
    operation: 'create',
    authUid: 'unverified_uid',
    emailVerified: false,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Path ID Poisoning',
    path: '/posts/invalid$path..id',
    operation: 'create',
    authUid: 'attacker_uid',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Client Timestamp Forgery',
    path: '/posts/post_3',
    operation: 'create',
    authUid: 'attacker_uid',
    createdAt: '2020-01-01T00:00:00Z',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Orphaned Like Counter Manipulation',
    path: '/posts/post_1',
    operation: 'update',
    authUid: 'attacker_uid',
    payload: { likesCount: 999 }, // Missing existsAfter like doc & wrong delta
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Follower Count Inflation',
    path: '/users/victim_uid',
    operation: 'update',
    authUid: 'attacker_uid',
    payload: { followersCount: 10000 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. DM Eavesdropping by Non-Participant',
    path: '/conversations/userA_userB/messages/msg_1',
    operation: 'get',
    authUid: 'attacker_uid',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. DM Sender Impersonation',
    path: '/conversations/attacker_userB/messages/msg_2',
    operation: 'create',
    authUid: 'attacker_uid',
    payload: { senderId: 'userB', type: 'text', text: 'fake' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Unbounded Array / Payload Exhaustion',
    path: '/conversations/conv_huge',
    operation: 'create',
    authUid: 'attacker_uid',
    payload: { participantIds: ['a', 'b', 'c', 'd', 'e'] },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Blanket List Scraping on Conversations',
    path: '/conversations',
    operation: 'list',
    authUid: 'attacker_uid',
    queryFilter: 'none',
    expected: 'PERMISSION_DENIED',
  },
];
