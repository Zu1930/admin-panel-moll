export interface Onboarding {
  orderId: string;
  status: string;
  buttonAvailability: boolean;
  armenian: {
    title: string;
    description: string;
    buttonText: string;
  };
  english: {
    title: string;
    description: string;
    buttonText: string;
  };
}
