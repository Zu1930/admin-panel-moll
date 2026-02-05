export interface MallServices {
  orderId: string;
  status: string;
  buttonRedirectUrl: string;
  buttonAvailability: boolean;
  armenian: {
    title: string;
    description: string;
    buttonText: string;
  };
  eglish: {
    title: string;
    description: string;
    buttonText: string;
  };
}
