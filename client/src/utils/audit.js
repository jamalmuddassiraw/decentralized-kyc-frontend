export const addLog = (message) => {
  const logs = JSON.parse(localStorage.getItem("audit_logs")) || [];
  logs.push({
    message,
    time: new Date().toLocaleString(),
  });
  localStorage.setItem("audit_logs", JSON.stringify(logs));
};

export const getLogs = () => {
  return JSON.parse(localStorage.getItem("audit_logs")) || [];
};
