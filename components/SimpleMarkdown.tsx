import React from 'react';

interface Props {
  content: string;
}

export const SimpleMarkdown: React.FC<Props> = ({ content }) => {
  if (!content) return null;

  const formatInline = (text: string) => {
    // Handle bold **text**
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-white font-bold">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  const renderLines = () => {
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let listItems: React.ReactNode[] = [];
    let inList = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      // Skip empty lines unless they break a list
      if (!trimmed) {
        if (inList) {
          elements.push(
            <ul key={`list-${i}`} className="list-disc pl-5 mb-4 space-y-2 text-slate-300">
              {listItems}
            </ul>
          );
          listItems = [];
          inList = false;
        }
        continue;
      }

      // Headers
      if (trimmed.startsWith('### ')) {
        if (inList) {
          elements.push(<ul key={`list-${i}`} className="list-disc pl-5 mb-4 space-y-2 text-slate-300">{listItems}</ul>);
          listItems = [];
          inList = false;
        }
        elements.push(<h3 key={`h3-${i}`} className="text-lg font-bold text-indigo-300 mt-6 mb-2">{formatInline(trimmed.slice(4))}</h3>);
        continue;
      }
      if (trimmed.startsWith('## ')) {
        if (inList) {
          elements.push(<ul key={`list-${i}`} className="list-disc pl-5 mb-4 space-y-2 text-slate-300">{listItems}</ul>);
          listItems = [];
          inList = false;
        }
        elements.push(<h2 key={`h2-${i}`} className="text-xl font-bold text-white mt-8 mb-4 border-b border-slate-700 pb-2">{formatInline(trimmed.slice(3))}</h2>);
        continue;
      }
      if (trimmed.startsWith('# ')) {
        if (inList) {
          elements.push(<ul key={`list-${i}`} className="list-disc pl-5 mb-4 space-y-2 text-slate-300">{listItems}</ul>);
          listItems = [];
          inList = false;
        }
        elements.push(<h1 key={`h1-${i}`} className="text-2xl font-bold text-white mt-8 mb-4">{formatInline(trimmed.slice(2))}</h1>);
        continue;
      }

      // List Items
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        inList = true;
        listItems.push(
          <li key={`li-${i}`} className="pl-1">
            {formatInline(trimmed.slice(2))}
          </li>
        );
        continue;
      }

      // Regular Paragraphs - break list if encountered
      if (inList) {
        elements.push(<ul key={`list-${i}`} className="list-disc pl-5 mb-4 space-y-2 text-slate-300">{listItems}</ul>);
        listItems = [];
        inList = false;
      }
      
      elements.push(<p key={`p-${i}`} className="text-slate-300 mb-4 leading-relaxed">{formatInline(trimmed)}</p>);
    }

    // Final flush
    if (inList) {
      elements.push(<ul key="list-final" className="list-disc pl-5 mb-4 space-y-2 text-slate-300">{listItems}</ul>);
    }

    return elements;
  };

  return <div className="text-base markdown-container">{renderLines()}</div>;
};