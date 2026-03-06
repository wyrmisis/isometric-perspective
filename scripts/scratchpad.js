/**
 * @param {----- TESTING AREA / ÁREA DE TESTES -----}
 */
// Wait for movement animation end
// const anim = CanvasAnimation.getAnimation(token.animationName);
// if(anim?.promise) await anim.promise;

/*
// Hook registrations
Hooks.on('changeScene', initializeOcclusionLayer);

Hooks.on('canvasReady',  updateOcclusionLayer);
Hooks.on('canvasPan',    updateOcclusionLayer);
Hooks.on('refreshToken', updateOcclusionLayer);
Hooks.on('updateToken',  updateOcclusionLayer);
Hooks.on('updateTile',   updateOcclusionLayer);

// Module initialization
Hooks.once('ready', () => {
  if (canvas.ready) {
    initializeOcclusionLayer();
  }
});





// Global configuration for occlusion layer
const occlusionConfig = {
  layer: null,
  initialized: false
};

// Core occlusion layer initialization
function initializeOcclusionLayer() {
  // Remove existing layer if present
  if (occlusionConfig.layer) {
    canvas.stage.removeChild(occlusionConfig.layer);
    occlusionConfig.layer.destroy({ children: true });
  }

  // Create new occlusion layer
  occlusionConfig.layer = new PIXI.Container();
  occlusionConfig.layer.name = "OcclusionLayer";
  occlusionConfig.layer.eventMode = 'passive';
  occlusionConfig.layer.interactiveChildren = false;

  canvas.stage.addChild(occlusionConfig.layer);
  occlusionConfig.initialized = true;
}

// Update occlusion layer based on current scene state
function updateOcclusionLayer() {
  if (!canvas?.ready || !occlusionConfig.initialized) {
    return;
  }

  // Clear previous occlusion elements
  occlusionConfig.layer.removeChildren();

  const tokens = canvas.tokens.placeables;
  const tiles = canvas.tiles.placeables;

  tokens.forEach(token => {
    if (!token?.mesh) return;

    const intersectingTiles = tiles.filter(tile => 
      detectTextureIntersectionWithShader(token, tile)
    );

    if (intersectingTiles.length > 0) {
      const occlusionSprite = createOcclusionSprite(token, intersectingTiles);
      occlusionConfig.layer.addChild(occlusionSprite);
    }
  });
}

// Create occlusion sprite with advanced masking
function createOcclusionSprite(token, intersectingTiles) {
  const sprite = new PIXI.Sprite(token.mesh.texture.clone());

  // Copiar transformações exatamente como o token original
  sprite.position.copyFrom(token.mesh.position);
  sprite.anchor.copyFrom(token.mesh.anchor);
  sprite.rotation = token.mesh.rotation;
  sprite.scale.copyFrom(token.mesh.scale);
  sprite.alpha = token.mesh.alpha;
  
  // Aplicar shader de interseção para cada tile intersectante
  const intersectionFilters = intersectingTiles.map(tile => 
    createIntersectionFilter(token.mesh.texture, tile.mesh.texture)
  );

  sprite.filters = [
      ...intersectionFilters, 
      colorMatrixFilter, 
      outlineFilter
  ];
  sprite.eventMode = 'passive';

  return sprite;
}

























// Advanced pixel intersection detection shader
const vertexShader = `
  attribute vec2 aVertexPosition;
  attribute vec2 aTextureCoord;
  uniform mat3 projectionMatrix;
  varying vec2 vTextureCoord;

  void main(void) {
    gl_Position = vec4((projectionMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0);
    vTextureCoord = aTextureCoord;
  }
`;

const fragmentShader = `
  precision highp float;

  uniform sampler2D tokenTexture;
  uniform sampler2D tileTexture;
  uniform vec2 textureSize;
  uniform float transparencyThreshold;

  varying vec2 vTextureCoord;

  void main(void) {
    // Amostragem das texturas nas mesmas coordenadas
    vec4 tokenPixel = texture2D(tokenTexture, vTextureCoord);
    vec4 tilePixel = texture2D(tileTexture, vTextureCoord);

    // Verificação precisa de transparência
    bool tokenTransparent = tokenPixel.a < transparencyThreshold;
    bool tileTransparent = tilePixel.a < transparencyThreshold;

    // Considerar interseção apenas se ambos não forem completamente transparentes
    if (!tokenTransparent && !tileTransparent) {
      // Cálculo de interseção com mesclagem suave
      float intersectionAlpha = min(tokenPixel.a, tilePixel.a);
      vec3 intersectionColor = mix(tokenPixel.rgb, tilePixel.rgb, 0.5);

      gl_FragColor = vec4(intersectionColor, intersectionAlpha);
    } else {
      // Manter transparência original do token
      gl_FragColor = tokenPixel;
    }
  }
`;


// Função para criar filtro de shader de interseção
function createIntersectionFilter(tokenTexture, tileTexture) {
  return new PIXI.Filter(vertexShader, fragmentShader, {
    tokenTexture: tokenTexture,
    tileTexture: tileTexture,
    textureSize: [
      tokenTexture.width,
      tokenTexture.height
    ],
    transparencyThreshold: 0.1  // Limiar de transparência ajustável
  });
}

// Função para detectar interseção de texturas usando shader
function detectTextureIntersectionWithShader(token, tile) {
  const tokenSprite = token.mesh;
  const tileSprite = tile.mesh;

  // Verificar sobreposição de bounding boxes primeiro (otimização)
  if (!isAABBIntersecting(tokenSprite, tileSprite)) 
    return false;
  
  // Criar renderTexture para análise de interseção
  const renderTexture = PIXI.RenderTexture.create({
    width: tokenSprite.width,   // Usar dimensões específicas do token
    height: tokenSprite.height
  });

  const intersectionFilter = createIntersectionFilter(
    tokenSprite.texture, 
    tileSprite.texture
  );
  
  // Criar sprite para processamento
  const intersectionSprite = new PIXI.Sprite(renderTexture);
  intersectionSprite.filters = [intersectionFilter];

  // Renderizar e analisar
  canvas.app.renderer.render(intersectionSprite, {
    renderTexture: renderTexture,
    clear: true
  });

  // Ler pixels da renderTexture
  const pixels = canvas.app.renderer.extract.pixels(renderTexture);
  
  // Contagem de pixels intersectados considerando transparência
  const totalPixels = pixels.length / 4;
  const intersectionPixels = pixels.reduce((count, pixel, index) => {
    // Verifica canal alpha e se é uma interseção significativa
    if (index % 4 === 3 && pixel > 25) {  // Canal alpha
      return count + 1;
    }
    return count;
  }, 0);

  renderTexture.destroy(true);

  // Considerar interseção se mais de 1% dos pixels forem intersectados
  return intersectionPixels / totalPixels > 0.01;
}

// Função auxiliar para verificação rápida de bounding boxes
function isAABBIntersecting(spriteA, spriteB) {
  const boundsA = spriteA.getBounds();
  const boundsB = spriteB.getBounds();

  return !(
    boundsA.right < boundsB.left || 
    boundsA.left > boundsB.right || 
    boundsA.bottom < boundsB.top || 
    boundsA.top > boundsB.bottom
  );
}









// Definição do isoOutlineFilter

const IsoOutlineVertexShader =`
  attribute vec2 aVertexPosition;
  attribute vec2 aTextureCoord;
  uniform mat3 projectionMatrix;
  varying vec2 vTextureCoord;

  void main(void) {
    gl_Position = vec4((projectionMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0);
    vTextureCoord = aTextureCoord;
  }
`;

const IsoOutlineFragmentShader = `
  varying vec2 vTextureCoord;

  uniform sampler2D uSampler;
  uniform float alpha;
  uniform vec2 outlineThickness;
  uniform vec4 outlineColor;
  uniform vec4 filterArea;
  uniform vec4 filterClamp;

  void main(void) {
    vec4 ownColor = texture2D(uSampler, vTextureCoord);
    vec4 curColor;
    float maxAlpha = 0.0;
    vec2 displaced;
  
    // Outline externo com mais samples e suavização
    for (float angle = 0.0; angle < 6.28318530718; angle += 0.19634954085) {  // Dividido em 32 samples
      // Múltiplas amostras em diferentes distâncias para cada ângulo
      for (float dist = 0.5; dist <= 1.0; dist += 0.25) {
        displaced.x = vTextureCoord.x + (outlineThickness.x * dist) * cos(angle);
        displaced.y = vTextureCoord.y + (outlineThickness.y * dist) * sin(angle);
        curColor = texture2D(uSampler, displaced);
        maxAlpha = max(maxAlpha, curColor.a * (1.0 - dist * 0.5));  // Peso baseado na distância
      }
    }

    // Outline interno com suavização
    float innerAlpha = 0.0;
    for (float angle = 0.0; angle < 6.28318530718; angle += 0.19634954085) {
      for (float dist = 0.25; dist <= 0.75; dist += 0.25) {
        displaced.x = vTextureCoord.x - (outlineThickness.x * dist) * cos(angle);
        displaced.y = vTextureCoord.y - (outlineThickness.y * dist) * sin(angle);
        curColor = texture2D(uSampler, displaced);
        innerAlpha = max(innerAlpha, step(curColor.a, 0.1) * (1.0 - dist * 0.5));
      }
    }
  
    float resultAlpha = max(maxAlpha, ownColor.a);
    float innerEffect = smoothstep(0.0, 0.5, innerAlpha) * ownColor.a;

    // Suaviza a transição entre cores
    vec3 color = ownColor.rgb;
    if (ownColor.a < 0.1) {
      color = outlineColor.rgb * smoothstep(0.0, 0.3, maxAlpha);
    } else if (innerEffect > 0.0) {
      color = mix(color, outlineColor.rgb, innerEffect * 0.5);
    }

    gl_FragColor = vec4(color, resultAlpha);
  }
`;

const fragmentShader22 = `
  varying vec2 vTextureCoord;

  uniform sampler2D uSampler;
  uniform float alpha;
  uniform vec2 outlineThickness;
  uniform vec4 outlineColor;
  uniform vec4 filterArea;
  uniform vec4 filterClamp;

  void main(void) {
    vec4 ownColor = texture2D(uSampler, vTextureCoord);
    vec4 curColor;
    float maxAlpha = 0.0;
    vec2 displaced;

    for (float angle = 0.0; angle < 6.28318530718; angle += 0.78539816339) {
      displaced.x = vTextureCoord.x + outlineThickness.x * cos(angle);
      displaced.y = vTextureCoord.y + outlineThickness.y * sin(angle);
      curColor = texture2D(uSampler, displaced);
      maxAlpha = max(maxAlpha, curColor.a);
    }
    float resultAlpha = max(maxAlpha, ownColor.a);
    gl_FragColor = vec4((ownColor.rgb * ownColor.a + outlineColor.rgb * (1.0 - ownColor.a)) * resultAlpha, resultAlpha);
   }
`;

// Defina a classe isoOutlineFilter
class IsoOutlineFilter extends PIXI.Filter {
  constructor(thickness = 1, color = 0x000000, alpha = 1) {
    super(IsoOutlineVertexShader, fragmentShader22);

    this.uniforms.outlineColor = new Float32Array(4);
    this.uniforms.outlineThickness = new Float32Array(2);
    this.uniforms.filterArea = new Float32Array(2);
    this.uniforms.alpha = alpha;

    this.color = color;
    this.thickness = thickness;
  }

  get alpha() { return this.uniforms.alpha; }
  set alpha(value) { this.uniforms.alpha = value; }

  get color() { return PIXI.utils.rgb2hex(this.uniforms.outlineColor); }
  set color(value) { PIXI.utils.hex2rgb(value, this.uniforms.outlineColor); }

  get thickness() { return this.uniforms.outlineThickness[0]; }
  set thickness(value) {
    const filterAreaX = this.uniforms.filterArea[0] || 1;
    const filterAreaY = this.uniforms.filterArea[1] || 1;
  
    this.uniforms.outlineThickness[0] = value / filterAreaX;
    this.uniforms.outlineThickness[1] = value / filterAreaY;
  }
}
// Adicione o isoOutlineFilter ao namespace PIXI.filters
PIXI.filters.isoOutlineFilter = IsoOutlineFilter;

// Blue ColorMatrix Filter
const colorMatrixFilter = new PIXI.ColorMatrixFilter();
colorMatrixFilter.alpha = 1;
colorMatrixFilter.matrix = [
  0.3,  0.0,  0.0,  0.0,  0.0,
  0.0,  0.3,  0.0,  0.0,  0.0,
  0.0,  0.0,  0.3,  0.0,  0.0,
  0.0,  0.0,  0.0,  1.0,  0.0
];

// Red Outline Filter with thin border
const outlineFilter = new PIXI.filters.isoOutlineFilter();
outlineFilter.thickness = 0.005;
outlineFilter.color = 0x00ff59;
*/
