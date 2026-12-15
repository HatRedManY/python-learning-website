import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = process.env.DATA_DIR || '/data';

const app = createApp({ dataDir: DATA_DIR });

app.listen(PORT, () => {
  console.log(`API listening on :${PORT}, data dir: ${DATA_DIR}`);
});