#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  {
    name: "datetime-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_current_datetime",
        description: "Отримати поточну дату, час, часовий пояс та ISO/людинозрозумілий формати.",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
    ],
  };
});

function getFormattedDateTime() {
  const options = {
    timeZone: "Europe/Kyiv",
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  };

  const formatter = new Intl.DateTimeFormat('en-US', options);
  const parts = formatter.formatToParts(new Date());
  
  const partMap = {};
  parts.forEach(p => partMap[p.type] = p.value);
  
  const date = `${partMap.year}-${partMap.month}-${partMap.day}`;
  const time = `${partMap.hour}:${partMap.minute}:${partMap.second}`;
  
  const now = new Date();
  const tzString = now.toLocaleString("en-US", { timeZone: "Europe/Kyiv" });
  const localDate = new Date(tzString);
  const diffMs = localDate.getTime() - now.getTime();
  const diffHours = Math.round(diffMs / 3600000);
  const sign = diffHours >= 0 ? "+" : "-";
  const absHours = Math.abs(diffHours).toString().padStart(2, '0');
  const offset = `${sign}${absHours}:00`;
  
  const iso = `${date}T${time}${offset}`;
  
  const ukrMonths = [
    "січня", "лютого", "березня", "квітня", "травня", "червня",
    "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"
  ];
  const dayInt = parseInt(partMap.day, 10);
  const monthInt = parseInt(partMap.month, 10) - 1;
  const human = `${dayInt} ${ukrMonths[monthInt]} ${partMap.year}, ${partMap.hour}:${partMap.minute}`;

  return {
    date,
    time,
    timezone: "Europe/Kyiv",
    iso,
    human
  };
}

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name } = request.params;

  try {
    if (name === "get_current_datetime") {
      const data = getFormattedDateTime();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(data, null, 2),
          },
        ],
      };
    }
    throw new Error(`Tool not found: ${name}`);
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Помилка: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Datetime MCP Server is running!");
}

main().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
