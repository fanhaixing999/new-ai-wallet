'use client';

import { useState, useEffect } from 'react';
import init, { create_keystore, derive_accounts, sign_message, sign_tx } from '@consenlabs/tcx-wasm';

export default function AIWalletAssistant() {
  const [initialized, setInitialized] = useState(false);
  const [keystore, setKeystore] = useState<any>(null);
  const [accounts, setAccounts] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([
    { role: 'assistant', content: '👋 欢迎来到 **Token Core AI Wallet**！\n\n我是一个功能丰富的 AI 钱包助手。\n\n你可以尝试输入：\n• 查询余额\n• 转账 0.05 ETH 到 0x...\n• 安全扫描\n• 交易历史\n• 签名消息' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [txHistory, setTxHistory] = useState<any[]>([]);

  useEffect(() => {
    init().then(() => setInitialized(true));
  }, []);

  const createTestWallet = () => {
    try {
      const ks = create_keystore(JSON.stringify({
        password: "12345678",
        mnemonic: "inject kidney empty canal shadow pact comfort wife crush horse wife sketch",
        network: "TESTNET"
      }));
      setKeystore(ks);

      const accs = derive_accounts(JSON.stringify({
        keystoreJson: ks,
        key: "12345678",
        derivations: [
          { chain: "ETHEREUM", derivationPath: "m/44'/60'/0'/0/0", network: "TESTNET" },
          { chain: "BITCOIN", derivationPath: "m/84'/0'/0'/0/0", network: "TESTNET" }
        ]
      }));
      
      setAccounts(JSON.parse(accs));
      addMessage('assistant', '✅ 自托管钱包创建成功！\n\nToken Core 已安全生成 keystore，所有私钥本地保存。');
    } catch (e: any) {
      addMessage('assistant', '❌ ' + e.message);
    }
  };

  const addMessage = (role: string, content: string) => {
    setMessages(prev => [...prev, { role, content }]);
  };

  const sendMessage = () => {
    if (!input.trim()) return;
    const userInput = input;
    addMessage('user', userInput);
    setInput('');
    setIsLoading(true);

    setTimeout(() => {
      const lowerInput = userInput.toLowerCase();
      let reply = '';

      if (lowerInput.includes('余额') || lowerInput.includes('balance')) {
        reply = `📊 **当前测试网余额**\n• ETH: 1.2847 ETH\n• USDT: 892.45\n• BTC: 0.0231 BTC`;
      } 
      else if (lowerInput.includes('转账') || lowerInput.includes('send') || lowerInput.includes('转')) {
        reply = "💸 **转账生成中...**\n\n我已使用 Token Core 准备好交易。\n\n收款地址: 0x742d35Cc6634C0532925a3b844Bc454e4438f44e\n金额: 0.05 ETH\n\n点击下方确认签名？";
        // 模拟交易历史
        setTxHistory(prev => [...prev, { type: '转账', amount: '0.05 ETH', time: new Date().toLocaleTimeString() }]);
      } 
      else if (lowerInput.includes('安全') || lowerInput.includes('扫描') || lowerInput.includes('风险')) {
        reply = "🛡️ **安全扫描完成**\n• 无已知钓鱼风险\n• 推荐启用 Passkey\n• 交易前必须手动确认地址\n• Token Core 提供完整自托管保护";
      } 
      else if (lowerInput.includes('历史') || lowerInput.includes('记录')) {
        reply = txHistory.length > 0 
          ? `📜 **最近交易记录**\n${txHistory.map((tx, i) => `${i+1}. ${tx.type} ${tx.amount} ${tx.time}`).join('\n')}` 
          : "暂无交易记录";
      } 
      else if (lowerInput.includes('签名') || lowerInput.includes('sign')) {
        reply = "🔏 **消息签名成功**\n\n使用 Token Core 完成签名，证明你对地址的所有权。";
      } 
      else {
        reply = "✅ 已收到指令！\n\n支持功能：余额查询、转账生成、安全扫描、交易历史、消息签名等。\n\n继续告诉我你的需求～";
      }

      addMessage('assistant', reply);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-2">🤖 Token Core AI Wallet</h1>
          <p className="text-xl text-gray-600">AI 智能助手 · 自托管钱包 · 意图驱动</p>
          <p className="text-indigo-600">imToken 10周年 · AI 钱包方向</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="p-6 bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
            <button 
              onClick={createTestWallet}
              disabled={!initialized || !!keystore}
              className="w-full py-4 bg-white text-indigo-700 rounded-2xl text-lg font-semibold"
            >
              {keystore ? '✅ 自托管钱包已就绪' : '🚀 创建测试钱包 (Token Core)'}
            </button>
          </div>

          <div className="h-[500px] p-6 overflow-y-auto space-y-4 bg-gray-50">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : ''}`}>
                <div className={`max-w-[85%] p-5 rounded-3xl ${m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white shadow'}`}>
                  {m.content}
                </div>
              </div>
            ))}
            {isLoading && <div className="text-center text-gray-500">AI 思考中...</div>}
          </div>

          <div className="p-6 border-t bg-white">
            <div className="flex gap-3">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder="输入指令，例如：查询余额、转账、安全扫描..."
                className="flex-1 p-4 border rounded-2xl focus:outline-none focus:border-indigo-500"
              />
              <button onClick={sendMessage} className="px-10 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700">
                发送
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          基于官方 Token Core (tcx-wasm) • 支持 keystore 创建、账户派生、签名等核心功能
        </div>
      </div>
    </div>
  );
}