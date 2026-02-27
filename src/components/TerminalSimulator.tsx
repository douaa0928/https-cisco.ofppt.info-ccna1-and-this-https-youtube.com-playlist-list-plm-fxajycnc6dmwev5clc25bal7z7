"use client";

import { useState, useRef, useEffect } from "react";
import type { PacketTracerCommand } from "@/lib/ccna-data";

interface TerminalLine {
  type: "input" | "output" | "error" | "system";
  content: string;
}

interface TerminalSimulatorProps {
  commands: PacketTracerCommand[];
  onCommandViewed?: (command: string) => void;
}

const TERMINAL_RESPONSES: Record<string, string[]> = {
  "enable": ["Password: ", "Router#"],
  "configure terminal": ["Enter configuration commands, one per line.  End with CNTL/Z.", "Router(config)#"],
  "show version": [
    "Cisco IOS Software, Version 15.1(4)M4",
    "Technical Support: http://www.cisco.com/techsupport",
    "Copyright (c) 1986-2012 by Cisco Systems, Inc.",
    "",
    "ROM: System Bootstrap, Version 15.1(4)M4",
    "Router uptime is 2 hours, 15 minutes",
    "System returned to ROM by power-on",
    "",
    "Cisco 1941 (revision 1.0) with 491520K/32768K bytes of memory.",
    "Processor board ID FTX152400KS",
    "2 Gigabit Ethernet interfaces",
    "DRAM configuration is 64 bits wide with parity disabled.",
    "255K bytes of non-volatile configuration memory.",
    "249856K bytes of ATA System CompactFlash 0 (Read/Write)",
  ],
  "show ip interface brief": [
    "Interface              IP-Address      OK? Method Status                Protocol",
    "GigabitEthernet0/0     192.168.1.1     YES manual up                    up",
    "GigabitEthernet0/1     10.0.0.1        YES manual up                    up",
    "Serial0/0/0            unassigned      YES unset  administratively down down",
  ],
  "show interfaces": [
    "GigabitEthernet0/0 is up, line protocol is up",
    "  Hardware is CN Gigabit Ethernet, address is 0060.5c5b.cd01 (bia 0060.5c5b.cd01)",
    "  Internet address is 192.168.1.1/24",
    "  MTU 1500 bytes, BW 1000000 Kbit/sec, DLY 10 usec,",
    "     reliability 255/255, txload 1/255, rxload 1/255",
    "  Encapsulation ARPA, loopback not set",
    "  Keepalive set (10 sec)",
    "  Full Duplex, 100Mbps, media type is RJ45",
    "  5 minute input rate 0 bits/sec, 0 packets/sec",
    "  5 minute output rate 0 bits/sec, 0 packets/sec",
  ],
  "show ip route": [
    "Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP",
    "       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area",
    "",
    "Gateway of last resort is not set",
    "",
    "      192.168.1.0/24 is variably subnetted, 2 subnets, 2 masks",
    "C        192.168.1.0/24 is directly connected, GigabitEthernet0/0",
    "L        192.168.1.1/32 is directly connected, GigabitEthernet0/0",
    "      10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks",
    "C        10.0.0.0/24 is directly connected, GigabitEthernet0/1",
    "L        10.0.0.1/32 is directly connected, GigabitEthernet0/1",
  ],
  "show running-config": [
    "Building configuration...",
    "",
    "Current configuration : 1234 bytes",
    "!",
    "version 15.1",
    "service timestamps debug datetime msec",
    "service timestamps log datetime msec",
    "no service password-encryption",
    "!",
    "hostname Router",
    "!",
    "enable secret 5 $1$mERr$hx5rVt7rPNoS4wqbXKX7m0",
    "!",
    "interface GigabitEthernet0/0",
    " ip address 192.168.1.1 255.255.255.0",
    " no shutdown",
    "!",
    "interface GigabitEthernet0/1",
    " ip address 10.0.0.1 255.255.255.0",
    " no shutdown",
    "!",
    "end",
  ],
  "show arp": [
    "Protocol  Address          Age (min)  Hardware Addr   Type   Interface",
    "Internet  192.168.1.1             -   0060.5c5b.cd01  ARPA   GigabitEthernet0/0",
    "Internet  192.168.1.10            5   0090.2b3c.4d5e  ARPA   GigabitEthernet0/0",
    "Internet  192.168.1.20            2   00d0.ba8e.6f7a  ARPA   GigabitEthernet0/0",
  ],
  "show mac address-table": [
    "          Mac Address Table",
    "-------------------------------------------",
    "",
    "Vlan    Mac Address       Type        Ports",
    "----    -----------       --------    -----",
    "   1    0060.5c5b.cd01    DYNAMIC     Fa0/1",
    "   1    0090.2b3c.4d5e    DYNAMIC     Fa0/2",
    "   1    00d0.ba8e.6f7a    DYNAMIC     Fa0/3",
    "   1    0010.1122.3344    DYNAMIC     Fa0/4",
  ],
  "show protocols": [
    "Global values:",
    "  Internet Protocol routing is enabled",
    "GigabitEthernet0/0 is up, line protocol is up",
    "  Internet address is 192.168.1.1/24",
    "GigabitEthernet0/1 is up, line protocol is up",
    "  Internet address is 10.0.0.1/24",
  ],
  "show ipv6 interface brief": [
    "GigabitEthernet0/0         [up/up]",
    "    FE80::260:5CFF:FE5B:CD01",
    "    2001:DB8:1::1",
    "GigabitEthernet0/1         [up/up]",
    "    FE80::260:5CFF:FE5B:CD02",
    "    2001:DB8:2::1",
  ],
  "?": [
    "Exec commands:",
    "  <1-99>      Session number to resume",
    "  connect     Open a terminal connection",
    "  disable     Turn off privileged commands",
    "  disconnect  Disconnect an existing network connection",
    "  enable      Turn on privileged commands",
    "  exit        Exit from the EXEC",
    "  logout      Exit from the EXEC",
    "  ping        Send echo messages",
    "  show        Show running system information",
    "  telnet      Open a telnet connection",
    "  traceroute  Trace route to destination",
  ],
  "exit": [""],
  "end": ["Router#"],
  "write memory": ["Building configuration...", "[OK]"],
  "copy running-config startup-config": [
    "Destination filename [startup-config]? ",
    "Building configuration...",
    "[OK]",
  ],
};

export default function TerminalSimulator({ commands, onCommandViewed }: TerminalSimulatorProps) {
  const [lines, setLines] = useState<TerminalLine[]>([
    { type: "system", content: "=== Simulateur Packet Tracer CCNA1 ===" },
    { type: "system", content: "Tapez une commande ou '?' pour l'aide. Tapez 'help' pour voir les commandes disponibles." },
    { type: "output", content: "" },
    { type: "output", content: "Router>" },
  ]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"user" | "privileged" | "config" | "config-if">("user");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [activeTab, setActiveTab] = useState<"terminal" | "reference">("terminal");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const getPrompt = () => {
    switch (mode) {
      case "user": return "Router>";
      case "privileged": return "Router#";
      case "config": return "Router(config)#";
      case "config-if": return "Router(config-if)#";
    }
  };

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [lines]);

  const processCommand = (cmd: string) => {
    const trimmed = cmd.trim().toLowerCase();
    const newLines: TerminalLine[] = [
      { type: "input", content: `${getPrompt()} ${cmd}` },
    ];

    if (trimmed === "help") {
      newLines.push({ type: "system", content: "=== Commandes disponibles ===" });
      commands.forEach(c => {
        newLines.push({ type: "output", content: `  ${c.command.padEnd(35)} - ${c.description}` });
      });
    } else if (trimmed === "clear" || trimmed === "cls") {
      setLines([
        { type: "system", content: "=== Simulateur Packet Tracer CCNA1 ===" },
        { type: "output", content: getPrompt() },
      ]);
      setInput("");
      return;
    } else if (trimmed === "enable" && mode === "user") {
      setMode("privileged");
      newLines.push({ type: "output", content: "Router#" });
    } else if (trimmed === "configure terminal" && mode === "privileged") {
      setMode("config");
      newLines.push({ type: "output", content: "Enter configuration commands, one per line.  End with CNTL/Z." });
      newLines.push({ type: "output", content: "Router(config)#" });
    } else if ((trimmed.startsWith("interface ")) && mode === "config") {
      setMode("config-if");
      newLines.push({ type: "output", content: `Router(config-if)#` });
    } else if (trimmed === "exit" || trimmed === "end") {
      if (mode === "config-if") {
        setMode("config");
        newLines.push({ type: "output", content: "Router(config)#" });
      } else if (mode === "config") {
        setMode("privileged");
        newLines.push({ type: "output", content: "Router#" });
      } else if (mode === "privileged") {
        setMode("user");
        newLines.push({ type: "output", content: "Router>" });
      }
    } else if (trimmed.startsWith("ping ")) {
      const target = trimmed.split(" ")[1];
      newLines.push({ type: "output", content: `Type escape sequence to abort.` });
      newLines.push({ type: "output", content: `Sending 5, 100-byte ICMP Echos to ${target}, timeout is 2 seconds:` });
      newLines.push({ type: "output", content: `!!!!!` });
      newLines.push({ type: "output", content: `Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms` });
    } else if (trimmed.startsWith("traceroute ")) {
      const target = trimmed.split(" ")[1];
      newLines.push({ type: "output", content: `Type escape sequence to abort.` });
      newLines.push({ type: "output", content: `Tracing the route to ${target}` });
      newLines.push({ type: "output", content: `  1 192.168.1.254 4 msec 4 msec 4 msec` });
      newLines.push({ type: "output", content: `  2 10.0.0.1 8 msec 8 msec 8 msec` });
      newLines.push({ type: "output", content: `  3 ${target} 12 msec 12 msec 12 msec` });
    } else if (trimmed.startsWith("hostname ")) {
      const name = cmd.trim().split(" ")[1];
      newLines.push({ type: "output", content: `${name}(config)#` });
    } else if (trimmed.startsWith("ip address ")) {
      newLines.push({ type: "output", content: "Router(config-if)#" });
    } else if (trimmed === "no shutdown") {
      newLines.push({ type: "output", content: "%LINK-5-CHANGED: Interface GigabitEthernet0/0, changed state to up" });
      newLines.push({ type: "output", content: "%LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/0, changed state to up" });
      newLines.push({ type: "output", content: "Router(config-if)#" });
    } else if (trimmed === "service password-encryption") {
      newLines.push({ type: "output", content: "Router(config)#" });
    } else if (trimmed.startsWith("enable secret ")) {
      newLines.push({ type: "output", content: "Router(config)#" });
    } else if (trimmed.startsWith("username ")) {
      newLines.push({ type: "output", content: "Router(config)#" });
    } else if (trimmed === "crypto key generate rsa") {
      newLines.push({ type: "output", content: "The name for the keys will be: Router.cisco.com" });
      newLines.push({ type: "output", content: "Choose the size of the key modulus in the range of 360 to 2048 for your" });
      newLines.push({ type: "output", content: "  General Purpose Keys. Choosing a key modulus greater than 512 may take" });
      newLines.push({ type: "output", content: "  a few minutes." });
      newLines.push({ type: "output", content: "" });
      newLines.push({ type: "output", content: "How many bits in the modulus [512]: 1024" });
      newLines.push({ type: "output", content: "% Generating 1024 bit RSA keys, keys will be non-exportable..." });
      newLines.push({ type: "output", content: "[OK] (elapsed time was 1 seconds)" });
    } else if (trimmed.startsWith("line vty")) {
      newLines.push({ type: "output", content: "Router(config-line)#" });
    } else if (trimmed === "ipv6 unicast-routing") {
      newLines.push({ type: "output", content: "Router(config)#" });
    } else if (trimmed.startsWith("ipv6 address ")) {
      newLines.push({ type: "output", content: "Router(config-if)#" });
    } else {
      const response = TERMINAL_RESPONSES[trimmed];
      if (response) {
        response.forEach(line => {
          newLines.push({ type: "output", content: line });
        });
      } else if (trimmed === "") {
        newLines.push({ type: "output", content: getPrompt() });
      } else {
        newLines.push({ type: "error", content: `% Unknown command or computer name, or unable to find computer address` });
        newLines.push({ type: "output", content: getPrompt() });
      }
    }

    if (!newLines.some(l => l.content.endsWith(">") || l.content.endsWith("#"))) {
      newLines.push({ type: "output", content: getPrompt() });
    }

    setLines(prev => [...prev, ...newLines]);

    // Track command viewed
    const matchedCmd = commands.find(c =>
      trimmed.startsWith(c.command.toLowerCase().split(" ")[0])
    );
    if (matchedCmd && onCommandViewed) {
      onCommandViewed(matchedCmd.command);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      processCommand(input);
      setHistory(prev => [input, ...prev.slice(0, 49)]);
      setHistoryIndex(-1);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const newIndex = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(newIndex);
      setInput(history[newIndex] || "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const newIndex = Math.max(historyIndex - 1, -1);
      setHistoryIndex(newIndex);
      setInput(newIndex === -1 ? "" : history[newIndex]);
    }
  };

  const categories = ["all", ...new Set(commands.map(c => c.category))];
  const filteredCommands = selectedCategory === "all"
    ? commands
    : commands.filter(c => c.category === selectedCategory);

  return (
    <div className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-700">
      {/* Tabs */}
      <div className="flex border-b border-gray-700">
        <button
          onClick={() => setActiveTab("terminal")}
          className={`flex-1 py-3 text-sm font-semibold transition-colors ${
            activeTab === "terminal"
              ? "bg-gray-800 text-green-400 border-b-2 border-green-400"
              : "text-gray-400 hover:text-white"
          }`}
        >
          💻 Terminal Cisco IOS
        </button>
        <button
          onClick={() => setActiveTab("reference")}
          className={`flex-1 py-3 text-sm font-semibold transition-colors ${
            activeTab === "reference"
              ? "bg-gray-800 text-blue-400 border-b-2 border-blue-400"
              : "text-gray-400 hover:text-white"
          }`}
        >
          📚 Référence Commandes
        </button>
      </div>

      {activeTab === "terminal" ? (
        <div>
          {/* Terminal header */}
          <div className="bg-gray-800 px-4 py-2 flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="ml-2 text-xs text-gray-400 font-mono">Packet Tracer - Router</span>
          </div>

          {/* Terminal output */}
          <div
            ref={terminalRef}
            className="bg-black p-4 h-80 overflow-y-auto font-mono text-sm cursor-text"
            onClick={() => inputRef.current?.focus()}
          >
            {lines.map((line, i) => (
              <div
                key={i}
                className={`leading-relaxed ${
                  line.type === "input" ? "text-white" :
                  line.type === "error" ? "text-red-400" :
                  line.type === "system" ? "text-cyan-400" :
                  "text-green-300"
                }`}
              >
                {line.content || "\u00A0"}
              </div>
            ))}
            <div className="flex items-center">
              <span className="text-green-300">{getPrompt()} </span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-transparent text-white outline-none font-mono caret-green-400"
                autoFocus
                spellCheck={false}
              />
            </div>
          </div>

          {/* Quick commands */}
          <div className="bg-gray-800 p-3 border-t border-gray-700">
            <p className="text-xs text-gray-500 mb-2">Commandes rapides:</p>
            <div className="flex flex-wrap gap-2">
              {["enable", "show ip interface brief", "show ip route", "show running-config", "show arp", "ping 192.168.1.10"].map(cmd => (
                <button
                  key={cmd}
                  onClick={() => {
                    processCommand(cmd);
                    setHistory(prev => [cmd, ...prev.slice(0, 49)]);
                  }}
                  className="text-xs bg-gray-700 hover:bg-gray-600 text-green-300 px-2 py-1 rounded font-mono transition-colors"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4">
          {/* Category filter */}
          <div className="flex flex-wrap gap-2 mb-4">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs px-3 py-1 rounded-full transition-colors ${
                  selectedCategory === cat
                    ? "bg-blue-600 text-white"
                    : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                }`}
              >
                {cat === "all" ? "Toutes" : cat}
              </button>
            ))}
          </div>

          {/* Commands list */}
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredCommands.map((cmd, i) => (
              <div key={i} className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <code className="text-green-400 font-mono text-sm font-bold bg-gray-900 px-2 py-1 rounded">
                    {cmd.command}
                  </code>
                  <span className="text-xs text-blue-400 bg-blue-400/10 px-2 py-1 rounded-full whitespace-nowrap">
                    {cmd.mode}
                  </span>
                </div>
                <p className="text-gray-300 text-sm mb-2">{cmd.description}</p>
                <div className="bg-black rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">Exemple:</p>
                  <pre className="text-green-300 font-mono text-xs whitespace-pre-wrap">{cmd.example}</pre>
                </div>
                <button
                  onClick={() => {
                    setActiveTab("terminal");
                    setInput(cmd.command.split("[")[0].trim());
                    inputRef.current?.focus();
                  }}
                  className="mt-2 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                >
                  → Essayer dans le terminal
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
