const CodeBlock = ({ code, language }) => {
  return (
    <div className="code-container">
      <div className="code-header">
        <span>{language}</span>
      </div>
      <pre className="code-block">
        <code>{code}</code>
      </pre>
    </div>
  );
};
export default CodeBlock;