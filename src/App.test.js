import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

beforeAll(() => {
  // jsdom has no modal dialogs
  HTMLElement.prototype.showModal = function () { this.open = true; };
  HTMLElement.prototype.close = function () { this.open = false; };
});

const ps5 = () => document.querySelector('[data-total="ps5"]');

test('shows no planted bugs until a hunt starts', () => {
  render(<App />);
  expect(ps5().textContent).toBe('4');
  expect(screen.queryByText('STR_EDUCATION_TITLE')).toBeNull();
  expect(screen.queryByLabelText('Missing texture')).toBeNull();
});

test('finding a bug opens its report and fixes it', () => {
  render(<App />);
  fireEvent.click(screen.getByText('Start the bug hunt'));
  expect(ps5().textContent).toBe('5');
  fireEvent.click(ps5());
  expect(screen.getByText("PS5 total doesn't match the table")).toBeInTheDocument();
  expect(screen.getByText('1 of 5 found')).toBeInTheDocument();
  expect(ps5().textContent).toBe('4');
});

test('picking something that works is not counted', () => {
  render(<App />);
  fireEvent.click(screen.getByText('Start the bug hunt'));
  fireEvent.click(document.querySelector('[data-total="pc"]'));
  expect(screen.getByText('PC total: working as intended.')).toBeInTheDocument();
  expect(screen.getByText('0 of 5 found')).toBeInTheDocument();
});

test('stopping the hunt removes the bugs', () => {
  render(<App />);
  fireEvent.click(screen.getByText('Start the bug hunt'));
  fireEvent.click(screen.getByText('Stop the hunt'));
  expect(ps5().textContent).toBe('4');
});
