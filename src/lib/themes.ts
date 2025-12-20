
export type Theme = {
  name: string;
  colors: {
    '--background': string;
    '--foreground': string;
    '--card': string;
    '--card-foreground': string;
    '--popover': string;
    '--popover-foreground': string;
    '--primary': string;
    '--primary-foreground': string;
    '--secondary': string;
    '--secondary-foreground': string;
    '--muted': string;
    '--muted-foreground': string;
    '--accent': string;
    '--accent-foreground': string;
    '--destructive': string;
    '--destructive-foreground': string;
    '--border': string;
    '--input': string;
    '--ring': string;
  };
};

export const themes: Theme[] = [
  {
    name: 'Rock Bottom',
    colors: {
      '--background': '20 20% 98%',
      '--foreground': '0 0% 9%',
      '--card': '0 0% 100%',
      '--card-foreground': '0 0% 9%',
      '--popover': '0 0% 100%',
      '--popover-foreground': '0 0% 9%',
      '--primary': '24 94% 50%',
      '--primary-foreground': '0 0% 98%',
      '--secondary': '0 0% 96.1%',
      '--secondary-foreground': '0 0% 9%',
      '--muted': '0 0% 96.1%',
      '--muted-foreground': '0 0% 45.1%',
      '--accent': '60 96% 80%',
      '--accent-foreground': '0 0% 9%',
      '--destructive': '0 84.2% 60.2%',
      '--destructive-foreground': '0 0% 98%',
      '--border': '0 0% 89.8%',
      '--input': '0 0% 89.8%',
      '--ring': '24 94% 50%',
    },
  },
  {
    name: 'Midnight',
    colors: {
      '--background': '240 10% 3.9%',
      '--foreground': '0 0% 98%',
      '--card': '240 10% 10%',
      '--card-foreground': '0 0% 98%',
      '--popover': '240 10% 3.9%',
      '--popover-foreground': '0 0% 98%',
      '--primary': '263 79% 67%',
      '--primary-foreground': '0 0% 98%',
      '--secondary': '240 4% 16%',
      '--secondary-foreground': '0 0% 98%',
      '--muted': '240 4% 16%',
      '--muted-foreground': '0 0% 63.9%',
      '--accent': '240 4% 16%',
      '--accent-foreground': '0 0% 98%',
      '--destructive': '0 63% 31%',
      '--destructive-foreground': '0 0% 98%',
      '--border': '240 4% 16%',
      '--input': '240 4% 16%',
      '--ring': '263 79% 67%',
    },
  },
  {
    name: 'Eco-Green',
    colors: {
      '--background': '120 25% 97%',
      '--foreground': '130 30% 20%',
      '--card': '120 20% 100%',
      '--card-foreground': '130 30% 20%',
      '--popover': '120 20% 100%',
      '--popover-foreground': '130 30% 20%',
      '--primary': '142 76% 36%',
      '--primary-foreground': '142 20% 96%',
      '--secondary': '130 15% 94%',
      '--secondary-foreground': '130 30% 20%',
      '--muted': '130 15% 94%',
      '--muted-foreground': '130 20% 40%',
      '--accent': '130 15% 90%',
      '--accent-foreground': '130 30% 20%',
      '--destructive': '0 84% 60%',
      '--destructive-foreground': '0 0% 98%',
      '--border': '130 10% 88%',
      '--input': '130 10% 88%',
      '--ring': '142 76% 36%',
    },
  },
  {
    name: 'Modern Minimalist',
    colors: {
      '--background': '0 0% 100%',
      '--foreground': '240 10% 3.9%',
      '--card': '0 0% 100%',
      '--card-foreground': '240 10% 3.9%',
      '--popover': '0 0% 100%',
      '--popover-foreground': '240 10% 3.9%',
      '--primary': '217 91% 60%',
      '--primary-foreground': '0 0% 98%',
      '--secondary': '240 5% 96%',
      '--secondary-foreground': '240 10% 3.9%',
      '--muted': '240 5% 96%',
      '--muted-foreground': '240 4% 46%',
      '--accent': '240 5% 96%',
      '--accent-foreground': '240 10% 3.9%',
      '--destructive': '0 84% 60%',
      '--destructive-foreground': '0 0% 98%',
      '--border': '240 6% 90%',
      '--input': '240 6% 90%',
      '--ring': '217 91% 60%',
    },
  },
];
