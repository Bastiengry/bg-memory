import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('react-native-safe-area-context', () => {
  const Mock = ({ children }: { children: React.ReactNode }) => children;
  return { SafeAreaProvider: Mock, SafeAreaView: Mock };
});

test('affiche le titre du jeu', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });
  expect(JSON.stringify(renderer?.toJSON())).toContain('Memory Voyage');
});
