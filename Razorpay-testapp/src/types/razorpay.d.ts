declare global {
  interface Window {
    Razorpay: any;
  }
}

declare class Razorpay {
  constructor(options: any);
  open(): void;
  on(event: string, handler: Function): void;
}

export = Razorpay;