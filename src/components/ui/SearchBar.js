import React, { useState, useEffect } from 'react';
import { InputGroup, Form } from 'react-bootstrap';
import { FaSearch } from 'react-icons/fa';
import './SearchBar.css';

const SearchBar = ({ onSearch, initialValue = '' }) => {
  const [searchTerm, setSearchTerm] = useState(initialValue);
  const [hasText, setHasText] = useState(!!initialValue);

  useEffect(() => {
    setSearchTerm(initialValue);
    setHasText(!!initialValue);
  }, [initialValue]);

  const handleChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setHasText(!!value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(searchTerm);
  };

  return (
    <Form onSubmit={handleSubmit} className="search-form">
      <InputGroup className="search-container">
        <Form.Control
          type="search"
          placeholder="Search products..."
          className={`search-bar ${hasText ? 'has-text' : ''}`}
          value={searchTerm}
          onChange={handleChange}
        />
        <button
          type="submit"
          className="search-button"
          aria-label="Search"
        >
          <FaSearch className="search-icon" />
        </button>
      </InputGroup>
    </Form>
  );
};

export default SearchBar;
