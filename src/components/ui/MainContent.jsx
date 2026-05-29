const MainContent = ({ children }) => {
  return (
    <main className="flex-1 p-6 bg-background-muted text-text">
      {children}
    </main>
  );
};

export default MainContent;