'use client';

import { ClerkProvider } from '@clerk/nextjs';
import { dark } from '@clerk/ui/themes';
import { useTheme } from 'next-themes';

// Clerk calculates shades from these, so they are literal copies of the colours in globals.css.
const shared = {
  colorPrimary: '#BF5645',
  colorTextOnPrimaryBackground: '#FFFFFF',
  fontFamily: 'inherit',
  fontSize: '0.875rem',
  borderRadius: '0.5rem',
};

const lightColors = {
  colorBackground: '#FFFFFF',
  colorInputBackground: '#FFFFFF',
  colorText: '#111114',
  colorInputText: '#111114',
  colorTextSecondary: '#565862',
  colorNeutral: '#111114',
  colorDanger: '#B92626',
};

const darkColors = {
  colorBackground: '#131316',
  colorInputBackground: '#212327',
  colorText: '#FFFFFF',
  colorInputText: '#FFFFFF',
  colorTextSecondary: '#9CA0AB',
  colorNeutral: '#FFFFFF',
  colorDanger: '#F87171',
};

// These are plain CSS, so they can follow the theme through the variables.
const panel = {
  border: '1px solid rgb(var(--lp-rule))',
  borderRadius: '1rem',
  boxShadow: '0 16px 36px -16px rgb(0 0 0 / 0.25)',
};
const link = { color: 'rgb(var(--lp-flame))', '&:hover': { color: 'rgb(var(--lp-flame))' } };

const elements = {
  cardBox: panel,
  userButtonPopoverCard: panel,
  headerTitle: { fontSize: '1.375rem', fontWeight: 500, letterSpacing: '-0.02em' },
  socialButtonsBlockButton: { minHeight: '2.5rem' },
  formFieldInput: {
    minHeight: '2.5rem',
    boxShadow: '0 0 0 1px rgb(var(--lp-field))',
    '&:hover': { boxShadow: '0 0 0 1px rgb(var(--lp-field))' },
    '&:focus': { boxShadow: '0 0 0 2px rgb(var(--lp-flame))' },
    '&[aria-invalid="true"]': { boxShadow: '0 0 0 2px rgb(var(--lp-danger))' },
  },
  formButtonPrimary: { minHeight: '2.5rem', fontWeight: 500 },
  footerActionLink: link,
  formFieldAction: link,
  formResendCodeLink: link,
  identityPreviewEditButton: link,
};

export function ClerkThemeProvider({ children }: { children: React.ReactNode }) {
  // `theme` can be "system". It is undefined on the server, where dark is the default.
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';

  return (
    <ClerkProvider
      appearance={{
        baseTheme: isLight ? undefined : dark,
        variables: { ...shared, ...(isLight ? lightColors : darkColors) },
        elements,
      }}
    >
      {children}
    </ClerkProvider>
  );
}
