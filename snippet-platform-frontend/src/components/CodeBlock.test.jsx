import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import CodeBlock from './CodeBlock';

describe('CodeBlock (unit)', () => {
  it('renders code and language label', () => {
    render(
      <CodeBlock
        code={'const sum = (a, b) => a + b;'}
        language="javascript"
      />
    );

    expect(screen.getByText('javascript')).toBeInTheDocument();
    expect(screen.getByText('const sum = (a, b) => a + b;')).toBeInTheDocument();
  });

  it('renders inside a pre/code block', () => {
    const { container } = render(
      <CodeBlock code="print('hi')" language="python" />
    );

    expect(container.querySelector('pre code')).toHaveTextContent("print('hi')");
  });
});
