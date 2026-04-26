export const getStoredHistory = () => {
  const data = localStorage.getItem('genetirx_history');
  return data ? JSON.parse(data) : [];
};

export const generateId = () => {
  const now = new Date();
  
  // Format YYYYMMDD
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const datePrefix = `${year}${month}${day}`;

  const history = getStoredHistory();
  
  // Find records from today to determine the next sequence number
  const todayRecords = history.filter(record => record.id && record.id.startsWith(`PGX-${datePrefix}`));
  
  let nextSeq = 1;
  if (todayRecords.length > 0) {
    // Extract max sequence number from today's IDs
    const sequences = todayRecords.map(r => {
      const match = r.id.match(/PGX-\d{8}(\d{4})/);
      return match ? parseInt(match[1], 10) : 0;
    });
    nextSeq = Math.max(...sequences) + 1;
  }
  
  const seqStr = String(nextSeq).padStart(4, '0');
  return `PGX-${datePrefix}${seqStr}`;
};

export const saveRecord = (moduleName, data, result) => {
  const history = getStoredHistory();
  const newId = generateId();
  
  const newRecord = {
    id: newId,
    timestamp: new Date().toISOString(),
    module: moduleName,
    data: data,
    result: result
  };
  
  history.unshift(newRecord); // Add to the beginning
  localStorage.setItem('genetirx_history', JSON.stringify(history));
  return newRecord;
};

export const clearHistory = () => {
  localStorage.removeItem('genetirx_history');
};
