export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
};

export type TabParamList = {
  Home: undefined;
  Search: undefined;
  Messages: undefined;
  Profile: undefined;
};

export type MainStackParamList = {
  Main: undefined;
  Home: undefined;
  Profile: undefined;
  MyProfile: undefined;
  EditProfile: {
    userId: string;
    role: 'student' | 'professional';
  };
  Settings: undefined;
  SuggestedMatches: undefined;
  RoommateSearch: undefined;
  MatchDetail: { userId: string };
  Chat: {
    conversationId: string;
    otherUserId: string;
    otherUserName: string;
    otherUserPhoto?: string;
  };
  Conversations: undefined;
  Messages: undefined;
  Search: undefined;
  ListingSearch: undefined;
  ListingDetail: { listingId: string };
  CreateListing: undefined;
  Report: {
    reportedUserId?: string;
    listingId?: string;
    reportType: 'user' | 'listing';
  };
};

export type RootStackParamList = {
  Auth: undefined;
  Main: {
    screen?: keyof TabParamList;
    params?: any;
  };
};
