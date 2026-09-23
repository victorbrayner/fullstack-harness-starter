import { Card } from 'design-system';
import { ClickButton } from '../components/ClickButton';

export default function Page() {
  return (
    <main>
      <Card>
        <h1>Hello, Next.js!</h1>
        <p>Boilerplate Next.js + NestJS + PostgreSQL.</p>
        <ClickButton />
      </Card>
    </main>
  );
}
