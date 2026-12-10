
import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TextileJourney from './components/TextileJourney';
import './styles/global.css';

function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <TextileJourney />
      </main>
    </>
  );
}

export default App;
