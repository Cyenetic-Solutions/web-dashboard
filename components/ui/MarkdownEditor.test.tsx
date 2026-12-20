import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { expect, it } from 'vitest';
import MarkdownEditor from './MarkdownEditor';

function Harness({ initial = '' }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  return <MarkdownEditor label="Description" value={value} onChange={setValue} />;
}

it('inserts a markdown table from the toolbar and previews it', () => {
  render(<Harness />);
  fireEvent.click(screen.getByRole('button', { name: 'Insert table' }));
  const box = screen.getByRole('textbox', { name: /Description/i }) as HTMLTextAreaElement;
  expect(box.value).toContain('| Column 1 | Column 2 | Column 3 |');
  expect(box.value).toContain('| --- | --- | --- |');

  fireEvent.click(screen.getByRole('tab', { name: 'Preview' }));
  expect(screen.getByRole('table')).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: 'Column 1' })).toBeInTheDocument();
});

it('converts a pasted Microsoft Word HTML table into a markdown table', () => {
  render(<Harness initial="Intro text" />);
  const box = screen.getByRole('textbox', { name: /Description/i }) as HTMLTextAreaElement;
  box.setSelectionRange(10, 10);

  const wordHtml = `
    <html><body><!--StartFragment-->
      <table class="MsoTableGrid">
        <tr>
          <td><p class="MsoNormal"><b>Control</b></p></td>
          <td align="center"><p class="MsoNormal">Status&nbsp;</p></td>
          <td colspan="2"><p class="MsoNormal">Notes</p></td>
        </tr>
        <tr>
          <td rowspan="2"><p class="MsoNormal">IAM</p></td>
          <td><p class="MsoNormal"><i>Pass</i></p></td>
          <td><p class="MsoNormal">A | B</p></td>
          <td><p class="MsoNormal">OK</p></td>
        </tr>
        <tr>
          <td><p class="MsoNormal">Review</p></td>
          <td><p class="MsoNormal">Pending</p></td>
          <td><p class="MsoNormal">Q2</p></td>
        </tr>
      </table>
    <!--EndFragment--></body></html>
  `;

  fireEvent.paste(box, {
    clipboardData: {
      getData: (type: string) => (type === 'text/html' ? wordHtml : ''),
      files: [],
    },
  });

  expect(box.value).toBe([
    'Intro text',
    '',
    '| **Control** | Status | Notes |  |',
    '| --- | :---: | --- | --- |',
    '| IAM | *Pass* | A \\| B | OK |',
    '|  | Review | Pending | Q2 |',
    '',
  ].join('\n'));
});

it('converts tab-separated clipboard text into a markdown table but ignores indented code', () => {
  const { rerender } = render(<Harness />);
  const box = screen.getByRole('textbox', { name: /Description/i }) as HTMLTextAreaElement;

  fireEvent.paste(box, {
    clipboardData: {
      getData: (type: string) => (type === 'text/plain' ? 'Name\tRole\nAlice\tAdmin\nBob\tAnalyst' : ''),
      files: [],
    },
  });

  expect(box.value).toContain('| Name | Role |\n| --- | --- |\n| Alice | Admin |\n| Bob | Analyst |');

  rerender(<Harness key="code" initial="" />);
  const codeBox = screen.getByRole('textbox', { name: /Description/i }) as HTMLTextAreaElement;
  const pasteEvent = new Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(pasteEvent, 'clipboardData', {
    value: {
      getData: (type: string) => (type === 'text/plain' ? '\tconst a = 1;\n\tconst b = 2;' : ''),
      files: [],
    },
  });
  fireEvent(codeBox, pasteEvent);
  expect(pasteEvent.defaultPrevented).toBe(false);
});

it('applies selected font color to text and preserves non-black Word table colors on paste', () => {
  render(<Harness initial="Hello world" />);
  const box = screen.getByRole('textbox', { name: /Description/i }) as HTMLTextAreaElement;
  box.setSelectionRange(6, 11);

  fireEvent.change(screen.getByLabelText('Pick text color'), { target: { value: '#10b981' } });
  expect(box.value).toBe('Hello {color:#10b981}world{/color}');

  fireEvent.paste(box, {
    clipboardData: {
      getData: (type: string) =>
        type === 'text/html'
          ? '<table><tr><td>Severity</td><td>Status</td></tr><tr><td><span style="color: rgb(225, 29, 72)">Critical</span></td><td><span style="color: windowtext">Open</span></td></tr></table>'
          : '',
      files: [],
    },
  });
  expect(box.value).toContain('| {color:#e11d48}Critical{/color} | Open |');
});

it('supports undo and redo across typing, deleting, formatting, color and table actions', () => {
  render(<Harness initial="Hello" />);
  const box = screen.getByRole('textbox', { name: /Description/i }) as HTMLTextAreaElement;

  box.setSelectionRange(0, 5);
  fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
  expect(box.value).toBe('**Hello**');

  fireEvent.click(screen.getByRole('button', { name: 'Insert table' }));
  expect(box.value).toContain('| Column 1 | Column 2 | Column 3 |');

  fireEvent.change(box, { target: { value: 'Updated', selectionStart: 7, selectionEnd: 7 } });
  expect(box.value).toBe('Updated');

  fireEvent.keyDown(box, { key: 'z', ctrlKey: true });
  expect(box.value).toContain('| Column 1 | Column 2 | Column 3 |');

  fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
  expect(box.value).toBe('**Hello**');

  fireEvent.keyDown(box, { key: 'z', ctrlKey: true });
  expect(box.value).toBe('Hello');

  fireEvent.keyDown(box, { key: 'z', ctrlKey: true, shiftKey: true });
  expect(box.value).toBe('**Hello**');

  fireEvent.click(screen.getByRole('button', { name: 'Redo' }));
  expect(box.value).toContain('| Column 1 | Column 2 | Column 3 |');
});

it('uploads a dropped PDF document and renders a full-page iframe preview', async () => {
  function DocHarness() {
    const [value, setValue] = useState('Read below:\n\nSee [inline](https://example.com/inline.pdf) for more.');
    return (
      <MarkdownEditor
        label="Description"
        value={value}
        onChange={setValue}
        onDocument={async (file) => ({
          url: `https://cdn.example.com/media/${file.name}`,
          title: 'Security Advisory',
        })}
      />
    );
  }

  render(<DocHarness />);
  const box = screen.getByRole('textbox', { name: /Description/i }) as HTMLTextAreaElement;
  box.setSelectionRange(11, 11);

  const pdfFile = new File(['%PDF-1.4'], 'advisory.pdf', { type: 'application/pdf' });
  fireEvent.drop(box, {
    dataTransfer: { files: [pdfFile] },
  });

  await screen.findByDisplayValue(/\[doc:Security Advisory\]\(https:\/\/cdn\.example\.com\/media\/advisory\.pdf\)/);

  fireEvent.click(screen.getByRole('tab', { name: 'Preview' }));
  const frame = screen.getByTitle('Security Advisory') as HTMLIFrameElement;
  expect(frame.tagName).toBe('IFRAME');
  expect(frame.src).toBe('https://cdn.example.com/media/advisory.pdf#toolbar=0&navpanes=0&view=FitH');
  expect(screen.getByRole('link', { name: 'inline' })).toBeInTheDocument();
});
