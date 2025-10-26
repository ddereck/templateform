export interface PaymentInfo {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardType: string;
}

export interface BankInfo {
  iban: string;
  bic: string;
}

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  billingAddress: string;
  email: string;
  phone: string;
}

export interface FormData {
  paymentInfo: PaymentInfo;
  bankInfo: BankInfo;
  personalInfo: PersonalInfo;
  useBankTransfer: boolean;
}