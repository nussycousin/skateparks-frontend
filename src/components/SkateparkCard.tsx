import React from 'react';

interface SkateparkCardProps {
  name: string;
  image: string;
  description: string;
}

const SkateparkCard: React.FC<SkateparkCardProps> = ({ name, image, description }) => {
  return (
    <div style={{ border: '1px solid #ccc', padding: '1rem', borderRadius: '8px', maxWidth: '300px' }}>
      <img src={image} alt={name} style={{ width: '100%', height: '180px', objectFit: 'cover', borderRadius: '4px' }} />
      <h3>{name}</h3>
      <p>{description}</p>
    </div>
  );
};

export default SkateparkCard;
