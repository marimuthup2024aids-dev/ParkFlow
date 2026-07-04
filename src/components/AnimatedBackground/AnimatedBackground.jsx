/**
 * AnimatedBackground.jsx
 * Sachin Cricket Company
 *
 * Renders the full-screen fixed particle background.
 * 120 individual <span> particles are generated — each is
 * styled entirely by the SCSS loop in AnimatedBackground.scss.
 */

import './AnimatedBackground.scss'

const PARTICLE_COUNT = 120

export default function AnimatedBackground() {
  return (
    <div className="animated-bg" aria-hidden="true">
      <div className="particles">
        {Array.from({ length: PARTICLE_COUNT }, (_, i) => (
          <span key={i} className="particle" />
        ))}
      </div>
    </div>
  )
}
