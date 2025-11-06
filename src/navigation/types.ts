// src/navigation/types.ts

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type MainStackParamList = {
  Home: undefined;
  LiveFacebook: undefined;
  LiveTikTok: undefined;
  DraftOrders: undefined;
  Orders: undefined;
  Customers: undefined;
  Products: undefined;
  Statistics: undefined;
  Settings: undefined;
  CreateOrder: { drafts?: any[] } | undefined;
  EditOrder: { order: any } | undefined;
  AddCustomer: undefined;
  AddProduct: undefined;
  PrinterSelect: undefined;
};
