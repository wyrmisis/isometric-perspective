/**
 * Unit tests for depth-calculations.js
 * Tests the calculateDepthValue() pure function using Given-When-Then format
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateDepthValue } from '../scripts/depth-calculations.js';
import { PROJECTION_TYPES } from '../scripts/projection-types.js';

describe('calculateDepthValue()', () => {
  
  describe('Position-based depth calculation', () => {
    
    describe('given True Isometric projection (ratio √3)', () => {
      const ratio = PROJECTION_TYPES['True Isometric'].ratio;
      const elevation = 0;
      const isToken = false;
      
      describe('given object at origin', () => {
        const x = 0, y = 0;
        
        it('when calculating depth, then returns zero', () => {
          // When
          const result = calculateDepthValue(x, y, elevation, ratio, isToken);
          
          // Then
          assert.strictEqual(result, 0);
        });
      });
      
      describe('given object at position (100, 200)', () => {
        const x = 100, y = 200;
        
        it('when calculating depth, then returns y minus x*ratio', () => {
          // When
          const result = calculateDepthValue(x, y, elevation, ratio, isToken);
          
          // Then - y - (x * ratio) = 200 - 173.205... ≈ 26.794
          const expected = y - (x * ratio);
          assert.ok(Math.abs(result - expected) < 0.001);
        });
      });
      
      describe('given object at position (200, 100) where x*ratio > y', () => {
        const x = 200, y = 100;
        
        it('when calculating depth, then returns negative depth value', () => {
          // When
          const result = calculateDepthValue(x, y, elevation, ratio, isToken);
          
          // Then - y - (x * ratio) = 100 - 346.410... ≈ -246.410
          const expected = y - (x * ratio);
          assert.ok(Math.abs(result - expected) < 0.001);
        });
      });
      
      describe('given object with negative coordinates (-50, -100)', () => {
        const x = -50, y = -100;
        
        it('when calculating depth, then handles negative positions correctly', () => {
          // When
          const result = calculateDepthValue(x, y, elevation, ratio, isToken);
          
          // Then - y - (x * ratio) = -100 - (-50 * sqrt(3)) ≈ -13.397
          const expected = y - (x * ratio);
          assert.ok(Math.abs(result - expected) < 0.001);
        });
      });
    });
    
  });
  
  describe('Elevation contribution', () => {
    
    describe('given True Isometric projection (ratio √3)', () => {
      const ratio = PROJECTION_TYPES['True Isometric'].ratio;
      const isToken = false;
      
      describe('given object at origin with elevation 10', () => {
        const x = 0, y = 0, elevation = 10;
        
        it('when calculating depth, then adds elevation multiplied by ratio', () => {
          // When
          const result = calculateDepthValue(x, y, elevation, ratio, isToken);
          
          // Then - elevation * ratio = 10 * sqrt(3) ≈ 17.320
          const expected = elevation * ratio;
          assert.ok(Math.abs(result - expected) < 0.001);
        });
      });
      
      describe('given object at origin with elevation -5', () => {
        const x = 0, y = 0, elevation = -5;
        
        it('when calculating depth, then handles negative elevation correctly', () => {
          // When
          const result = calculateDepthValue(x, y, elevation, ratio, isToken);
          
          // Then - elevation * ratio = -5 * sqrt(3) ≈ -8.660
          const expected = elevation * ratio;
          assert.ok(Math.abs(result - expected) < 0.001);
        });
      });
      
      describe('given object at position (50, 100) with zero elevation', () => {
        const x = 50, y = 100, elevation = 0;
        
        it('when calculating depth, then only position contributes', () => {
          // When
          const result = calculateDepthValue(x, y, elevation, ratio, isToken);
          
          // Then - only position depth matters
          const expected = y - (x * ratio);
          assert.ok(Math.abs(result - expected) < 0.001);
        });
      });
      
      describe('given object at position (100, 200) with elevation 10', () => {
        const x = 100, y = 200, elevation = 10;
        
        it('when calculating depth, then combines position and elevation correctly', () => {
          // When
          const result = calculateDepthValue(x, y, elevation, ratio, isToken);
          
          // Then - positionDepth + elevationDepth
          const expected = (y - (x * ratio)) + (elevation * ratio);
          assert.ok(Math.abs(result - expected) < 0.001);
        });
      });
    });
    
  });
  
  describe('Token priority boost', () => {
    
    describe('given object at origin with zero elevation', () => {
      const x = 0, y = 0, elevation = 0;
      const ratio = PROJECTION_TYPES['True Isometric'].ratio;
      
      describe('given object is a token', () => {
        const isToken = true;
        
        it('when calculating depth, then applies +0.001 offset', () => {
          // When
          const result = calculateDepthValue(x, y, elevation, ratio, isToken);
          
          // Then - tokens get a small boost to render in front of tiles
          assert.strictEqual(result, 0.001);
        });
      });
      
      describe('given object is not a token', () => {
        const isToken = false;
        
        it('when calculating depth, then applies no offset', () => {
          // When
          const result = calculateDepthValue(x, y, elevation, ratio, isToken);
          
          // Then
          assert.strictEqual(result, 0);
        });
      });
    });
    
    describe('given token at position (100, 200) with elevation 10', () => {
      const x = 100, y = 200, elevation = 10;
      const ratio = PROJECTION_TYPES['True Isometric'].ratio;
      const isToken = true;
      
      it('when calculating depth, then applies boost with position and elevation', () => {
        // When
        const result = calculateDepthValue(x, y, elevation, ratio, isToken);
        
        // Then - standard formula plus token boost
        const expected = (y - (x * ratio)) + (elevation * ratio) + 0.001;
        assert.ok(Math.abs(result - expected) < 0.0001);
      });
    });
    
  });
  
  describe('Different projection types', () => {
    const x = 100, y = 200, elevation = 10;
    const isToken = false;
    
    // Test each projection type
    Object.entries(PROJECTION_TYPES).forEach(([projectionName, projection]) => {
      describe(`given ${projectionName} projection (ratio ${projection.ratio})`, () => {
        const ratio = projection.ratio;
        
        it('when calculating depth, then uses correct ratio', () => {
          // When
          const result = calculateDepthValue(x, y, elevation, ratio, isToken);
          
          // Then - positionDepth + elevationDepth
          const expected = (y - (x * ratio)) + (elevation * ratio);
          assert.ok(Math.abs(result - expected) < 0.001);
        });
      });
    });
    
  });
  
  describe('Edge cases', () => {
    
    describe('given True Isometric projection (ratio √3)', () => {
      const ratio = PROJECTION_TYPES['True Isometric'].ratio;
      const isToken = false;
      
      describe('given very large coordinates', () => {
        const x = 10000, y = 20000, elevation = 100;
        
        it('when calculating depth, then handles large values correctly', () => {
          // When
          const result = calculateDepthValue(x, y, elevation, ratio, isToken);
          
          // Then
          const expected = (y - (x * ratio)) + (elevation * ratio);
          assert.ok(Math.abs(result - expected) < 0.01);
        });
      });
      
      describe('given decimal coordinates', () => {
        const x = 123.456, y = 789.012, elevation = 3.14;
        
        it('when calculating depth, then handles decimals correctly', () => {
          // When
          const result = calculateDepthValue(x, y, elevation, ratio, isToken);
          
          // Then
          const expected = (y - (x * ratio)) + (elevation * ratio);
          assert.ok(Math.abs(result - expected) < 0.001);
        });
      });
    });
    
    describe('given zero ratio', () => {
      const ratio = 0;
      const x = 100, y = 200, elevation = 10;
      const isToken = false;
      
      it('when calculating depth, then only y position contributes', () => {
        // When
        const result = calculateDepthValue(x, y, elevation, ratio, isToken);
        
        // Then - with ratio 0, x and elevation don't contribute
        assert.strictEqual(result, y);
      });
    });
    
    describe('given negative ratio', () => {
      const ratio = -1;
      const x = 100, y = 200, elevation = 10;
      const isToken = false;
      
      it('when calculating depth, then handles negative ratio correctly', () => {
        // When
        const result = calculateDepthValue(x, y, elevation, ratio, isToken);
        
        // Then - y - (x * -1) + (elevation * -1) = 200 + 100 - 10 = 290
        assert.strictEqual(result, 290);
      });
    });
    
  });
  
  describe('Mathematical properties', () => {
    
    describe('given True Isometric projection (ratio √3)', () => {
      const ratio = PROJECTION_TYPES['True Isometric'].ratio;
      const elevation = 0;
      const isToken = false;
      
      it('when calculating depth for different positions, then formula is consistent', () => {
        // Given
        const x1 = 100, y1 = 200;
        const x2 = 50, y2 = 150;
        
        // When
        const result1 = calculateDepthValue(x1, y1, elevation, ratio, isToken);
        const result2 = calculateDepthValue(x2, y2, elevation, ratio, isToken);
        
        // Then - both follow the formula y - (x * ratio)
        const expected1 = y1 - (x1 * ratio);
        const expected2 = y2 - (x2 * ratio);
        assert.ok(Math.abs(result1 - expected1) < 0.001);
        assert.ok(Math.abs(result2 - expected2) < 0.001);
      });
      
      it('when doubling position coordinates, then result doubles', () => {
        // Given
        const x1 = 100, y1 = 200;
        const x2 = 200, y2 = 400;
        
        // When
        const result1 = calculateDepthValue(x1, y1, elevation, ratio, isToken);
        const result2 = calculateDepthValue(x2, y2, elevation, ratio, isToken);
        
        // Then
        assert.ok(Math.abs(result2 - (result1 * 2)) < 0.001);
      });
    });
    
    describe('given object at origin with True Isometric projection', () => {
      const x = 0, y = 0;
      const ratio = PROJECTION_TYPES['True Isometric'].ratio;
      const isToken = false;
      
      it('when doubling elevation, then result doubles', () => {
        // Given
        const elevation1 = 5;
        const elevation2 = 10;
        
        // When
        const result1 = calculateDepthValue(x, y, elevation1, ratio, isToken);
        const result2 = calculateDepthValue(x, y, elevation2, ratio, isToken);
        
        // Then
        assert.ok(Math.abs(result2 - (result1 * 2)) < 0.001);
      });
    });
    
    describe('given True Isometric projection with position and elevation', () => {
      const ratio = PROJECTION_TYPES['True Isometric'].ratio;
      const isToken = false;
      
      it('when combining position and elevation, then contributions are additive', () => {
        // Given
        const x = 100, y = 200, elevation = 10;
        
        // When
        const posOnly = calculateDepthValue(x, y, 0, ratio, isToken);
        const elevOnly = calculateDepthValue(0, 0, elevation, ratio, isToken);
        const combined = calculateDepthValue(x, y, elevation, ratio, isToken);
        
        // Then
        assert.ok(Math.abs(combined - (posOnly + elevOnly)) < 0.001);
      });
    });
    
  });
  
});
