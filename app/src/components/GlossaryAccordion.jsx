import React, { useState, useMemo } from 'react';
import { Accordion, AccordionItem, Search, Tag } from '@carbon/react';
import { Book, Idea } from '@carbon/icons-react';
import { getGlossary } from '../data';

export default function GlossaryAccordion() {
  const glossary = getGlossary();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const cats = new Set(glossary.map((item) => item.category));
    return ['All', ...Array.from(cats)];
  }, [glossary]);

  const filteredGlossary = useMemo(() => {
    return glossary.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        item.term.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q) ||
        (item.analogy && item.analogy.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [glossary, searchQuery, selectedCategory]);

  return (
    <div className="lab-card glossary-card">
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Tag type="teal">Interactive Reference</Tag>
          <Tag type="cool-gray">{glossary.length} Essential Concepts</Tag>
        </div>
        <h3 style={{ fontSize: '1.35rem', fontWeight: 600 }}>
          Quantum Safe Glossary
        </h3>
        <p style={{ color: '#525252', marginTop: '0.25rem' }}>
          Plain-language definitions and intuitive analogies for executives, security architects, and developers.
        </p>
      </div>

      {/* Search and Category Filters */}
      <div className="glossary-filter-bar">
        <Search
          size="md"
          id="glossary-search"
          labelText="Search terminology"
          placeholder="Search by term, concept, or algorithm..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="glossary-search-input"
        />

        <div className="glossary-category-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`glossary-pill ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Accordion List */}
      {filteredGlossary.length === 0 ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#525252' }}>
          No glossary terms match your search criteria.
        </div>
      ) : (
        <Accordion align="start" className="glossary-accordion">
          {filteredGlossary.map((item, idx) => (
            <AccordionItem
              key={item.term}
              title={item.term}
            >
              <div className="glossary-item-body">
                <Tag type="gray" size="sm" className="glossary-cat-tag">
                  {item.category}
                </Tag>
                <p className="glossary-definition">{item.definition}</p>

                {item.analogy && (
                  <div className="glossary-analogy-box">
                    <Idea size={18} className="glossary-analogy-icon" />
                    <div>
                      <strong>Intuitive Analogy: </strong>
                      <span>{item.analogy}</span>
                    </div>
                  </div>
                )}
              </div>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}
