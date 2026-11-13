import React, { useState } from 'react';
import { Bot, User, AlertCircle, Copy, Check, ExternalLink, Image as ImageIcon, Maximize2, X, AlertTriangle, Play, RotateCcw } from 'lucide-react';
import ImageAnalysisCard from './ImageAnalysisCard';

export default function VedaMessage({ msg, onCopy, copiedId, onSendQuickAction, onContinue, onRetry }) {
  const isUser = msg.sender === 'user';
  const [selectedModalImage, setSelectedModalImage] = useState(null);

  const realImages = msg.responseData?.data?.images || msg.images || [];
  const wikiSummary = msg.responseData?.data?.wikiSummary || null;

  const rawText = msg.text || '';
  const hasContent = rawText.trim().length > 0;

  // Exact data-driven status evaluation
  const status = msg.generationStatus || msg.responseData?.generationStatus || (msg.isInterrupted ? 'interrupted' : (msg.isError ? 'error' : 'completed'));
  const isInterrupted = status === 'interrupted' && hasContent;
  const isError = status === 'error' || (!hasContent && !isUser);

  return (
    <div className={`veda-msg-row ${isUser ? 'veda-msg-user' : 'veda-msg-bot'}`}>
      <div className="veda-avatar">
        {isUser ? <User size={16} color="#FFFFFF" /> : <Bot size={16} color="#FFFFFF" />}
      </div>

      <div className="veda-msg-bubble">
        <div className="veda-msg-meta">
          <span className="veda-msg-author">{isUser ? 'You' : 'VEDA AI'}</span>
          <span className="veda-msg-time">{msg.timestamp}</span>
        </div>

        {/* Real Landmark Photo Gallery Grid if available */}
        {!isUser && realImages.length > 0 && (
          <div className="veda-image-gallery-box">
            <div className="veda-gallery-header">
              <ImageIcon size={13} color="#C85A17" />
              <span>Real Landmark Photography</span>
            </div>
            <div className={`veda-gallery-grid veda-grid-${Math.min(realImages.length, 3)}`}>
              {realImages.map((img, idx) => (
                <div 
                  key={idx} 
                  className="veda-gallery-item"
                  onClick={() => setSelectedModalImage(img)}
                >
                  <img src={img.url} alt={img.title || 'Monument'} loading="lazy" />
                  <div className="veda-gallery-overlay">
                    <span className="veda-img-title">{img.title}</span>
                    <span className="veda-img-source">{img.source || 'Wikimedia Commons'}</span>
                    <Maximize2 size={14} className="veda-zoom-icon" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Wikipedia Verified Knowledge Banner if available */}
        {!isUser && wikiSummary && wikiSummary.wikiUrl && (
          <div className="veda-wiki-banner">
            <div className="veda-wiki-title">
              <strong>📖 Wikipedia Encyclopedia Reference:</strong> {wikiSummary.title}
            </div>
            {wikiSummary.extract && (
              <p className="veda-wiki-extract">{wikiSummary.extract.slice(0, 180)}...</p>
            )}
            <a 
              href={wikiSummary.wikiUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="veda-wiki-link"
            >
              Read Complete Wikipedia Article <ExternalLink size={12} />
            </a>
          </div>
        )}

        {/* Primary Message Content */}
        {hasContent && (
          <div className="veda-msg-content">
            {/* Render image analysis card if type is image_analysis */}
            {msg.responseData?.type === 'image_analysis' && (
              <ImageAnalysisCard 
                data={msg.responseData.data} 
                onSendQuickAction={onSendQuickAction} 
              />
            )}

            {/* Render formatted markdown HTML content */}
            <div dangerouslySetInnerHTML={{ __html: formatMarkdownToHtml(rawText) }} />
          </div>
        )}

        {/* 1. INTERRUPTED RESPONSE BANNER — Shows ONLY when genuinely interrupted with partial content */}
        {!isUser && isInterrupted && (
          <div className="veda-interrupted-banner">
            <div className="veda-interrupted-title">
              <AlertTriangle size={15} color="#D97706" />
              <span>VEDA's response was interrupted before it finished.</span>
            </div>
            <div className="veda-interrupted-actions">
              {onContinue && (
                <button className="veda-btn-continue" onClick={() => onContinue(msg)}>
                  <Play size={12} /> Continue
                </button>
              )}
              {onRetry && (
                <button className="veda-btn-retry" onClick={() => onRetry(msg)}>
                  <RotateCcw size={12} /> Retry
                </button>
              )}
            </div>
          </div>
        )}

        {/* 2. API / EMPTY RESPONSE ERROR BANNER — Shows ONLY Retry, NO Continue */}
        {!isUser && isError && (
          <div className="veda-error-banner">
            <div className="veda-error-title">
              <AlertCircle size={15} color="#DC2626" />
              <span>{rawText || "Something went wrong while generating your response."}</span>
            </div>
            {onRetry && (
              <div className="veda-error-actions">
                <button className="veda-btn-retry" onClick={() => onRetry(msg)}>
                  <RotateCcw size={12} /> Retry
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. NORMAL COMPLETED ACTIONS — Shows ONLY Copy Response, NO Continue */}
        {!isUser && !isError && !isInterrupted && hasContent && (
          <div className="veda-msg-actions">
            <button className="veda-action-link" onClick={() => onCopy(msg.id, rawText)}>
              {copiedId === msg.id ? <Check size={12} /> : <Copy size={12} />}
              {copiedId === msg.id ? 'Copied Text' : 'Copy Response'}
            </button>
          </div>
        )}
      </div>

      {/* Full Resolution Image Lightbox Modal */}
      {selectedModalImage && (
        <div className="veda-img-modal-backdrop" onClick={() => setSelectedModalImage(null)}>
          <div className="veda-img-modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="veda-modal-close-btn" onClick={() => setSelectedModalImage(null)}>
              <X size={18} />
            </button>
            <img src={selectedModalImage.url} alt={selectedModalImage.title} className="veda-modal-full-img" />
            <div className="veda-modal-caption">
              <h4>{selectedModalImage.title}</h4>
              <p>Source: {selectedModalImage.source || 'Wikimedia Commons'} • Credit: {selectedModalImage.author || 'Public Media'}</p>
              {selectedModalImage.wikiUrl && (
                <a href={selectedModalImage.wikiUrl} target="_blank" rel="noopener noreferrer" className="veda-modal-wiki-btn">
                  View Article Page <ExternalLink size={13} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Rich Markdown to HTML Parser with Icons & Line-by-Line Table Parsing
 * Converts Markdown formatting, callout quotes, bullet lists, internet links, and markdown tables to clean HTML.
 */
function formatMarkdownToHtml(markdownText = '') {
  if (!markdownText) return '';

  let html = markdownText;

  // Code blocks
  html = html.replace(/```([\s\S]*?)```/g, '<pre className="veda-code-block"><code>$1</code></pre>');

  // Parse Markdown Tables Line-by-Line to ensure zero dropped rows
  html = parseMarkdownTables(html);

  // Headers with Dynamic Icon Decorators
  const getHeaderIcon = (titleStr = '') => {
    const t = titleStr.toLowerCase();
    if (t.includes('welcome')) return '✨';
    if (t.includes('morning') || t.includes('day 1') || t.includes('start')) return '🌅';
    if (t.includes('afternoon') || t.includes('noon')) return '☀️';
    if (t.includes('evening') || t.includes('night')) return '🌙';
    if (t.includes('food') || t.includes('culinary') || t.includes('eat') || t.includes('dish')) return '🍛';
    if (t.includes('budget') || t.includes('cost') || t.includes('price') || t.includes('fee')) return '💰';
    if (t.includes('history') || t.includes('architecture') || t.includes('monument') || t.includes('temple') || t.includes('fort')) return '🏛️';
    if (t.includes('weather') || t.includes('climate')) return '🌤️';
    if (t.includes('tip') || t.includes('replan') || t.includes('note')) return '💡';
    return '📍';
  };

  html = html.replace(/^### (.*$)/gim, (m, g1) => `<h3 className="veda-md-h3"><span className="veda-hdr-icon">${getHeaderIcon(g1)}</span> ${g1}</h3>`);
  html = html.replace(/^## (.*$)/gim, (m, g1) => `<h2 className="veda-md-h2"><span className="veda-hdr-icon">${getHeaderIcon(g1)}</span> ${g1}</h2>`);
  html = html.replace(/^# (.*$)/gim, (m, g1) => `<h1 className="veda-md-h1"><span className="veda-hdr-icon">${getHeaderIcon(g1)}</span> ${g1}</h1>`);

  // Blockquotes / Callout Highlights
  html = html.replace(/^> (.*$)/gim, '<blockquote className="veda-md-quote"><span className="veda-quote-icon">💡</span> <div>$1</div></blockquote>');

  // Markdown Links [title](url) -> open in new tab with link icon
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" className="veda-md-link">$1 <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline;margin-left:2px;"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg></a>');

  // Bold & Italics
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong className="veda-md-bold">$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em className="veda-md-italic">$1</em>');

  // Bullet Lists
  html = html.replace(/^\s*[-•]\s+(.*$)/gim, '<li className="veda-md-li">$1</li>');
  html = html.replace(/(<li className="veda-md-li">[\s\S]*?<\/li>)/g, '<ul className="veda-md-ul">$1</ul>');
  html = html.replace(/<\/ul>\s*<ul className="veda-md-ul">/g, '');

  // Line breaks
  html = html.replace(/\n\n/g, '<div className="veda-md-p-gap"></div>');
  html = html.replace(/\n/g, '<br />');

  return html;
}

function parseMarkdownTables(text = '') {
  const lines = text.split('\n');
  let inTable = false;
  let tableHeaders = [];
  let tableRows = [];
  let resultLines = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('|')) {
      if (line.includes('---')) {
        continue;
      }
      let cells = line.split('|').map(c => c.trim());
      if (cells.length > 0 && cells[0] === '') cells.shift();
      if (cells.length > 0 && cells[cells.length - 1] === '') cells.pop();

      if (cells.length > 0) {
        if (!inTable) {
          inTable = true;
          tableHeaders = cells;
          tableRows = [];
        } else {
          tableRows.push(cells);
        }
      }
    } else {
      if (inTable) {
        resultLines.push(renderHtmlTable(tableHeaders, tableRows));
        inTable = false;
        tableHeaders = [];
        tableRows = [];
      }
      resultLines.push(lines[i]);
    }
  }

  if (inTable) {
    resultLines.push(renderHtmlTable(tableHeaders, tableRows));
  }

  return resultLines.join('\n');
}

function renderHtmlTable(headers = [], rows = []) {
  const ths = headers.map(h => `<th className="veda-th">${h}</th>`).join('');
  const trs = rows.map(row => {
    const tds = row.map(c => `<td className="veda-td">${c}</td>`).join('');
    return `<tr>${tds}</tr>`;
  }).join('');

  return `<div className="veda-table-wrap"><table className="veda-md-table"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
}
