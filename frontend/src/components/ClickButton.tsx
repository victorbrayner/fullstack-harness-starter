'use client';

import { Button } from 'design-system';

export function ClickButton() {
  return <Button onClick={() => console.log('clicked')}>OK</Button>;
}
