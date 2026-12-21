import React from 'react';
import type { ChapterBlock } from '../../data/chapters/types';
import { renderDiagramSvg } from '../../utils/strategicDiagrams';

interface ChapterBlocksProps {
  blocks: ChapterBlock[];
}

export const ChapterBlocks: React.FC<ChapterBlocksProps> = ({ blocks }) => {
  return (
    <div className="bp-blocks">
      {blocks.map((block, index) => {
        if (block.type === 'paragraph') {
          return (
            <p key={index} className="bp-paragraph">
              {block.text}
            </p>
          );
        }

        if (block.type === 'subheading') {
          return (
            <h3 key={index} className="bp-subheading">
              {block.title}
            </h3>
          );
        }

        if (block.type === 'bullets') {
          return (
            <ul key={index} className="bp-bullets">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </ul>
          );
        }

        if (block.type === 'callout') {
          return (
            <aside key={index} className="bp-callout">
              <div className="bp-callout-label">{block.title}</div>
              <p>{block.text}</p>
            </aside>
          );
        }

        if (block.type === 'diagram') {
          return (
            <figure key={index} className="bp-figure bp-diagram-figure">
              <div
                className="bp-diagram"
                // The diagram renderer returns a self-contained, trusted SVG string from local source data.
                dangerouslySetInnerHTML={{ __html: renderDiagramSvg(block.id) }}
              />
              <figcaption>{block.caption}</figcaption>
            </figure>
          );
        }

        if (block.type === 'table') {
          const numericColumns = new Set(block.numericColumns ?? []);
          return (
            <figure key={index} className="bp-figure">
              <figcaption>{block.caption}</figcaption>
              <div className="bp-table-wrap">
                <table className="bp-table">
                  <thead>
                    <tr>
                      {block.headers.map((header, headerIndex) => (
                        <th
                          key={headerIndex}
                          scope="col"
                          className={numericColumns.has(headerIndex) ? 'is-numeric' : undefined}
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {row.map((cell, cellIndex) => (
                          <td
                            key={cellIndex}
                            className={numericColumns.has(cellIndex) ? 'is-numeric' : undefined}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </figure>
          );
        }

        return null;
      })}
    </div>
  );
};
