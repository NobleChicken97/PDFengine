import { Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Home } from '@/pages/Home';
import { Merge } from '@/pages/Merge';
import { Split } from '@/pages/Split';
import { Extract } from '@/pages/Extract';
import { Convert } from '@/pages/Convert';
import { MarkdownToPdf } from '@/pages/MarkdownToPdf';
import { Chat } from '@/pages/Chat';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/merge" element={<Merge />} />
        <Route path="/split" element={<Split />} />
        <Route path="/extract" element={<Extract />} />
        <Route path="/convert" element={<Convert />} />
        <Route path="/markdown-to-pdf" element={<MarkdownToPdf />} />
        <Route path="/chat" element={<Chat />} />
      </Routes>
    </Layout>
  );
}

export default App;
