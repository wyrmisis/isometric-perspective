/**
 * Unit tests for depth-calculations.js
 * Tests the calculateDepthValue() pure function
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateDepthValue } from '../scripts/depth-calculations.js';

describe('calculateDepthValue()', () => {
  
  describe('Position-based depth calculation', () => {
    
    it('should calculate depth for object at origin', () => {
      const result = calculateDepthValue(0, 0, 0, Math.sqrt(3), false);
      
      // At origin: positionDepth = 0 - (0 * sqrt(3)) = 0
      // elevationDepth = 0 * sqrt(3) = 0
      // typeOffset = 0 (not a token)
      assert.strictEqual(result, 0);
    });
    
    it('should calculate depth for object with positive x and y', () => {
      const ratio = Math.sqrt(3);
      const result = calculateDepthValue(100, 200, 0, ratio, false);
      
      // positionDepth = 200 - (100 * sqrt(3)) = 200 - 173.205... = 26.794...
      const expected = 200 - (100 * ratio);
      assert.ok(Math.abs(result - expected) < 0.001);
    });
    
    it('should calculate depth where x * ratio > y (negative depth)', () => {
      const ratio = Math.sqrt(3);
      const result = calculateDepthValue(200, 100, 0, ratio, false);
      
      // positionDepth = 100 - (200 * sqrt(3)) = 100 - 346.410... = -246.410...
      const expected = 100 - (200 * ratio);
      assert.ok(Math.abs(result - expected) < 0.001);
    });
    
    it('should handle negative positions', () => {
      const ratio = Math.sqrt(3);
      const result = calculateDepthValue(-50, -100, 0, ratio, false);
      
      // positionDepth = -100 - (-50 * sqrt(3)) = -100 + 86.602... = -13.397...
      const expected = -100 - (-50 * ratio);
      assert.ok(Math.abs(result - expected) < 0.001);
    });
    
  });
  
  describe('Elevation contribution', () => {
    
    it('should add elevation multiplied by ratio', () => {
      const ratio = Math.sqrt(3);
      const result = calculateDepthValue(0, 0, 10, ratio, false);
      
      // positionDepth = 0
      // elevationDepth = 10 * sqrt(3) = 17.320...
      const expected = 10 * ratio;
      assert.ok(Math.abs(result - expected) < 0.001);
    });
    
    it('should handle negative elevation', () => {
      const ratio = Math.sqrt(3);
      const result = calculateDepthValue(0, 0, -5, ratio, false);
      
      // elevationDepth = -5 * sqrt(3) = -8.660...
      const expected = -5 * ratio;
      assert.ok(Math.abs(result - expected) < 0.001);
    });
    
    it('should handle zero elevation', () => {
      const ratio = Math.sqrt(3);
      const result = calculateDepthValue(50, 100, 0, ratio, false);
      
      // elevation = 0, so only position matters
      const expected = 100 - (50 * ratio);
      assert.ok(Math.abs(result - expected) < 0.001);
    });
    
    it('should combine position and elevation correctly', () => {
      const ratio = Math.sqrt(3);
      const result = calculateDepthValue(100, 200, 10, ratio, false);
      
      // positionDepth = 200 - (100 * sqrt(3)) = 26.794...
      // elevationDepth = 10 * sqrt(3) = 17.320...
      // total = 44.115...
      const expected = (200 - (100 * ratio)) + (10 * ratio);
      assert.ok(Math.abs(result - expected) < 0.001);
    });
    
  });
  
  describe('Token priority boost', () => {
    
    it('should apply -0.001 offset for tokens', () => {
      const result = calculateDepthValue(0, 0, 0, Math.sqrt(3), true);
      
      // typeOffset = -0.001 for tokens
      assert.strictEqual(result, -0.001);
    });
    
    it('should not apply offset for non-tokens', () => {
      const result = calculateDepthValue(0, 0, 0, Math.sqrt(3), false);
      
      // typeOffset = 0 for non-tokens
      assert.strictEqual(result, 0);
    });
    
    it('should apply token boost with position and elevation', () => {
      const ratio = Math.sqrt(3);
      const result = calculateDepthValue(100, 200, 10, ratio, true);
      
      const expected = (200 - (100 * ratio)) + (10 * ratio) - 0.001;
      assert.ok(Math.abs(result - expected) < 0.0001);
    });
    
  });
  
  describe('Different projection ratios', () => {
    
    it('should use ratio 2 (Dimetric) correctly', () => {
      const result = calculateDepthValue(100, 200, 10, 2, false);
      
      // ratio = 2
      // positionDepth = 200 - (100 * 2) = 0
      // elevationDepth = 10 * 2 = 20
      assert.strictEqual(result, 20);
    });
    
    it('should use ratio √2 (Overhead) correctly', () => {
      const ratio = 1.414213389;
      const result = calculateDepthValue(100, 200, 0, ratio, false);
      
      // positionDepth = 200 - (100 * 1.414213389) = 58.578...
      const expected = 200 - (100 * ratio);
      assert.ok(Math.abs(result - expected) < 0.001);
    });
    
    it('should use ratio 1 (Custom) correctly', () => {
      const result = calculateDepthValue(100, 200, 5, 1, false);
      
      // ratio = 1
      // positionDepth = 200 - (100 * 1) = 100
      // elevationDepth = 5 * 1 = 5
      assert.strictEqual(result, 105);
    });
    
    it('should work with ratio √3 (True Isometric)', () => {
      const ratio = Math.sqrt(3);
      const result = calculateDepthValue(100, 100, 0, ratio, false);
      
      const expected = 100 - (100 * ratio);
      assert.ok(Math.abs(result - expected) < 0.001);
    });
    
  });
  
  describe('Edge cases', () => {
    
    it('should handle very large coordinates', () => {
      const ratio = Math.sqrt(3);
      const result = calculateDepthValue(10000, 20000, 100, ratio, false);
      
      const expected = (20000 - (10000 * ratio)) + (100 * ratio);
      assert.ok(Math.abs(result - expected) < 0.01);
    });
    
    it('should handle decimal coordinates', () => {
      const ratio = Math.sqrt(3);
      const result = calculateDepthValue(123.456, 789.012, 3.14, ratio, false);
      
      const expected = (789.012 - (123.456 * ratio)) + (3.14 * ratio);
      assert.ok(Math.abs(result - expected) < 0.001);
    });
    
    it('should handle zero ratio', () => {
      const result = calculateDepthValue(100, 200, 10, 0, false);
      
      // With ratio 0: positionDepth = 200, elevationDepth = 0
      assert.strictEqual(result, 200);
    });
    
    it('should handle negative ratio', () => {
      const result = calculateDepthValue(100, 200, 10, -1, false);
      
      // positionDepth = 200 - (100 * -1) = 300
      // elevationDepth = 10 * -1 = -10
      assert.strictEqual(result, 290);
    });
    
  });
  
  describe('Mathematical properties', () => {
    
    it('should verify formula consistency', () => {
      const ratio = Math.sqrt(3);
      
      const result1 = calculateDepthValue(100, 200, 0, ratio, false);
      const result2 = calculateDepthValue(50, 150, 0, ratio, false);
      
      // Verify they follow the formula consistently
      const expected1 = 200 - (100 * ratio);
      const expected2 = 150 - (50 * ratio);
      
      assert.ok(Math.abs(result1 - expected1) < 0.001);
      assert.ok(Math.abs(result2 - expected2) < 0.001);
    });
    
    it('should scale linearly with position', () => {
      const ratio = Math.sqrt(3);
      const result1 = calculateDepthValue(100, 200, 0, ratio, false);
      const result2 = calculateDepthValue(200, 400, 0, ratio, false);
      
      // Doubling position should double the result
      assert.ok(Math.abs(result2 - (result1 * 2)) < 0.001);
    });
    
    it('should scale linearly with elevation', () => {
      const ratio = Math.sqrt(3);
      const result1 = calculateDepthValue(0, 0, 5, ratio, false);
      const result2 = calculateDepthValue(0, 0, 10, ratio, false);
      
      // Doubling elevation should double the result
      assert.ok(Math.abs(result2 - (result1 * 2)) < 0.001);
    });
    
    it('should be additive for position and elevation', () => {
      const ratio = Math.sqrt(3);
      
      const posOnly = calculateDepthValue(100, 200, 0, ratio, false);
      const elevOnly = calculateDepthValue(0, 0, 10, ratio, false);
      const combined = calculateDepthValue(100, 200, 10, ratio, false);
      
      // Combined should equal sum of individual contributions
      assert.ok(Math.abs(combined - (posOnly + elevOnly)) < 0.001);
    });
    
  });
  
});
