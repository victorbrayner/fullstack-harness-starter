import { render, screen } from '@testing-library/react';
import Page from './page';

test('renders without crashing', () => {
  render(<Page />);
  expect(screen.getByRole('main')).toBeInTheDocument();
});
