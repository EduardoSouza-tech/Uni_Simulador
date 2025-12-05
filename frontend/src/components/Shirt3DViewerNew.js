import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

const Shirt3DViewerNew = ({ 
  primaryColor = '#ffffff', 
  secondaryColor = '#000000', 
  accentColor = '#ff0000',
  shirtModel = 'basic',
  playerName = '',
  playerNumber = '',
  teamLogo = null,
  companyLogo = null,
  sleeveColor = null,
  collarColor = null,
  cuffColor = null,
  pattern = 'solid', // solid, striped, gradient, blocks
  collarStyle = 'solid', // solid, striped, ribbed, contrast
  cuffStyle = 'solid', // solid, striped, ribbed, contrast
  textPosition = 'back', // front, back, both
  numberSize = 'large', // small, medium, large
  logoPosition = 'center', // center, left, right
  sponsorText = '',
  customText = '',
  autoRotate = false,
  chestLogo = null,
  backLogo = null,
  sleeveLogo = null,
  logoSettings = { size: 0.2, positionX: -0.05, positionY: 0.08, positionZ: 0.12 }
}) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const controlsRef = useRef(null);
  const wrapperRef = useRef(null);
  const logoSettingsRef = useRef(logoSettings);
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!mountRef.current) return;

    console.log('🚀 Iniciando Shirt3DViewer...');

    // Setup básico
    const scene = new THREE.Scene();
    
    // Criar fundo de estúdio com gradiente
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 2048;
    const ctx = canvas.getContext('2d');
    
    // Gradiente radial do centro para as bordas (efeito de iluminação de estúdio)
    const gradient = ctx.createRadialGradient(1024, 1024, 200, 1024, 1024, 1400);
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.5, '#f0f0f0');
    gradient.addColorStop(1, '#d0d0d0');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 2048, 2048);
    
    const bgTexture = new THREE.CanvasTexture(canvas);
    scene.background = bgTexture;
    
    // Adicionar fog para profundidade
    scene.fog = new THREE.Fog(0xe0e0e0, 8, 20);
    
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      45,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 8);
    camera.lookAt(0, 0, 0);
    console.log('📷 Câmera posicionada em (0, 0, 8)');

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    rendererRef.current = renderer;
    
    console.log('✅ Renderer criado');
    console.log('📐 Container:', mountRef.current.clientWidth, 'x', mountRef.current.clientHeight);
    
    mountRef.current.appendChild(renderer.domElement);
    
    // Garantir que o canvas seja visível
    renderer.domElement.style.display = 'block';
    console.log('✅ Canvas anexado ao DOM');

    // Controles
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 4;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI / 2 + 0.2;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 2.0;
    controlsRef.current = controls;

    // ========== ILUMINAÇÃO DE ESTÚDIO PROFISSIONAL ==========
    
    // Luz ambiente suave
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    // Luz principal (Key Light) - frente superior direita
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.0);
    keyLight.position.set(5, 8, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 50;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0001;
    scene.add(keyLight);

    // Luz de preenchimento (Fill Light) - esquerda frontal
    const fillLight = new THREE.DirectionalLight(0xb3d9ff, 0.5);
    fillLight.position.set(-5, 3, 5);
    scene.add(fillLight);

    // Luz de contorno (Rim Light) - atrás
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.6);
    rimLight.position.set(0, 5, -8);
    scene.add(rimLight);

    // Luz inferior para eliminar sombras pesadas
    const bottomLight = new THREE.DirectionalLight(0xffffff, 0.3);
    bottomLight.position.set(0, -5, 3);
    scene.add(bottomLight);

    // Luzes pontuais laterais para destaque
    const spotLight1 = new THREE.SpotLight(0xffffff, 0.5);
    spotLight1.position.set(8, 3, 0);
    spotLight1.angle = Math.PI / 6;
    spotLight1.penumbra = 0.3;
    scene.add(spotLight1);

    const spotLight2 = new THREE.SpotLight(0xffffff, 0.5);
    spotLight2.position.set(-8, 3, 0);
    spotLight2.angle = Math.PI / 6;
    spotLight2.penumbra = 0.3;
    scene.add(spotLight2);

    // ========== CENÁRIO DE ESTÚDIO ==========
    
    // Chão reflexivo tipo estúdio
    const groundGeometry = new THREE.PlaneGeometry(50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xffffff,
      roughness: 0.1,
      metalness: 0.05,
      envMapIntensity: 0.5
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -2;
    ground.receiveShadow = true;
    ground.userData.isStudioElement = true;
    scene.add(ground);

    // Backdrop circular branco (ciclorama)
    const backdropGeometry = new THREE.CylinderGeometry(15, 15, 20, 32, 1, true);
    const backdropMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      side: THREE.BackSide,
      roughness: 0.9,
      metalness: 0
    });
    const backdrop = new THREE.Mesh(backdropGeometry, backdropMaterial);
    backdrop.position.set(0, 8, 0);
    backdrop.userData.isStudioElement = true;
    scene.add(backdrop);

    // Piso com gradiente sutil
    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = 512;
    floorCanvas.height = 512;
    const floorCtx = floorCanvas.getContext('2d');
    const floorGradient = floorCtx.createRadialGradient(256, 256, 50, 256, 256, 256);
    floorGradient.addColorStop(0, '#ffffff');
    floorGradient.addColorStop(1, '#f5f5f5');
    floorCtx.fillStyle = floorGradient;
    floorCtx.fillRect(0, 0, 512, 512);
    
    const floorTexture = new THREE.CanvasTexture(floorCanvas);
    floorTexture.wrapS = THREE.RepeatWrapping;
    floorTexture.wrapT = THREE.RepeatWrapping;
    floorTexture.repeat.set(4, 4);
    ground.material.map = floorTexture;
    ground.material.needsUpdate = true;

    // Grupo para a camisa
    const shirtGroup = new THREE.Group();
    scene.add(shirtGroup);

    // CRIAR GEOMETRIA VISÍVEL IMEDIATAMENTE
    console.log('🔵 Criando geometria de exemplo...');
    const geometry = new THREE.BoxGeometry(1.5, 2, 0.5);
    const material = new THREE.MeshStandardMaterial({ 
      color: 0xff6b6b,
      roughness: 0.5,
      metalness: 0.2
    });
    const cube = new THREE.Mesh(geometry, material);
    cube.castShadow = true;
    cube.receiveShadow = true;
    shirtGroup.add(cube);
    console.log('✅ Cubo VERMELHO adicionado à cena (você DEVE ver isso!)');

    // Tentar carregar o modelo GLB
    console.log('⏳ Tentando carregar modelo:', shirtModel);
    
    // Definir qual modelo carregar baseado no tipo
    let modelPath = '/models/tshirt.glb'; // padrão
    if (shirtModel === 'polo') {
      modelPath = '/models/polo.glb';
    } else if (shirtModel === 'sueter') {
      modelPath = '/models/sueter.glb';
    } else if (shirtModel === 'escolar') {
      modelPath = '/models/escolar.glb';
    }
    
    console.log('📂 Carregando modelo:', modelPath);
    const loader = new GLTFLoader();
    
    loader.load(
      modelPath,
      (gltf) => {
        console.log('✅ Modelo GLB carregado!', gltf);
        shirtGroup.remove(cube);
        
        const model = gltf.scene;
        
        // Calcular bounding box para centralizar e escalar corretamente
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        
        console.log('📦 Tamanho do modelo (x, y, z):', size.x, size.y, size.z);
        console.log('📍 Centro do modelo (x, y, z):', center.x, center.y, center.z);
        
        // Criar um grupo wrapper para aplicar transformações
        const wrapper = new THREE.Group();
        wrapper.add(model);
        
        // Centralizar modelo DENTRO do wrapper
        model.position.set(-center.x, -center.y, -center.z);
        
        // Escalar o wrapper (tamanho máximo = 3 unidades)
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 3 / maxDim;
        wrapper.scale.set(scale, scale, scale);
        
        // Posicionar wrapper no centro da cena
        wrapper.position.set(0, 0, 0);
        wrapperRef.current = wrapper;
        console.log('🔍 wrapperRef.current definido:', wrapperRef.current);
        
        console.log('🔍 Escala aplicada:', scale);
        console.log('🔍 Dimensão máxima original:', maxDim);
        console.log('✅ Modelo centralizado e reposicionado');
        
        model.traverse((child) => {
          if (child.isMesh) {
            // Aplicar padrão e cores baseado no nome do mesh
            const meshName = child.name.toLowerCase();
            let materialColor = primaryColor;
            
            // Identificar partes específicas e aplicar cores
            if (meshName.includes('sleeve') || meshName.includes('manga')) {
              materialColor = sleeveColor || primaryColor;
            } else if (meshName.includes('collar') || meshName.includes('gola')) {
              materialColor = collarColor || secondaryColor;
            } else if (meshName.includes('stripe') || meshName.includes('listra')) {
              materialColor = secondaryColor;
            }
            
            // Criar material com padrão
            const material = createMaterialWithPattern(materialColor, pattern);
            child.material = material;
            child.userData.originalMaterial = material.clone(); // Guardar original
            child.castShadow = true;
            child.receiveShadow = true;
            console.log('🎨 Material aplicado ao mesh:', child.name, 'Cor:', materialColor);
          }
        });
        
        // Adicionar personalizações (logos, textos, números)
        addCustomizations(wrapper, scale);
        
        shirtGroup.add(wrapper);
        setLoading(false);
        console.log('✅ Modelo (wrapper) adicionado à cena com escala', scale);
      },
      (xhr) => {
        const percent = xhr.total > 0 ? (xhr.loaded / xhr.total * 100) : 0;
        setLoadingProgress(percent);
        console.log(`⏳ Progresso: ${percent.toFixed(0)}%`);
      },
      (error) => {
        console.error('❌ Erro ao carregar GLB:', error);
        setError(error.message);
        setLoading(false);
      }
    );

    // Animação
    let animationId;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      controls.update();
      // Rotação controlada apenas pelo autoRotate
      renderer.render(scene, camera);
    };
    animate();

    // Responsividade
    const handleResize = () => {
      if (!mountRef.current) return;
      camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Recarregar modelo quando shirtModel mudar
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    console.log('🔄 Mudando modelo para:', shirtModel);
    setLoading(true);

    // Encontrar o shirtGroup
    const shirtGroup = scene.children.find(child => child.type === 'Group');
    if (!shirtGroup) return;

    // Limpar modelos antigos do grupo
    const oldModels = [];
    shirtGroup.traverse((child) => {
      if (child.isMesh && !child.userData.isCustomText) {
        oldModels.push(child);
      }
    });
    
    oldModels.forEach(mesh => {
      if (mesh.parent) {
        mesh.parent.remove(mesh);
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (mesh.material.map) mesh.material.map.dispose();
          mesh.material.dispose();
        }
      }
    });

    // Adicionar cubo temporário
    const geometry = new THREE.BoxGeometry(1.5, 2, 0.5);
    const material = new THREE.MeshStandardMaterial({ 
      color: 0xff6b6b,
      roughness: 0.5,
      metalness: 0.2
    });
    const tempCube = new THREE.Mesh(geometry, material);
    tempCube.castShadow = true;
    tempCube.receiveShadow = true;
    shirtGroup.add(tempCube);

    // Carregar novo modelo
    let modelPath = '/models/tshirt.glb';
    if (shirtModel === 'polo') {
      modelPath = '/models/polo.glb';
    } else if (shirtModel === 'sueter') {
      modelPath = '/models/sueter.glb';
    } else if (shirtModel === 'escolar') {
      modelPath = '/models/escolar.glb';
    } else if (shirtModel === 'social') {
      modelPath = '/models/social.glb';
    }

    console.log('📂 Carregando novo modelo:', modelPath);
    const loader = new GLTFLoader();

    loader.load(
      modelPath,
      (gltf) => {
        console.log('✅ Novo modelo carregado!');
        shirtGroup.remove(tempCube);
        tempCube.geometry.dispose();
        tempCube.material.dispose();

        const model = gltf.scene;

        // Calcular bounding box
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        console.log('📦 Tamanho do novo modelo:', size.x, size.y, size.z);

        // Criar wrapper
        const wrapper = new THREE.Group();
        wrapper.add(model);

        model.position.set(-center.x, -center.y, -center.z);

        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 3 / maxDim;
        wrapper.scale.set(scale, scale, scale);
        wrapper.position.set(0, 0, 0);

        // Aplicar materiais com detecção inteligente
        model.traverse((child) => {
          if (child.isMesh) {
            const meshName = child.name.toLowerCase();
            let targetColor = primaryColor;
            let newMaterial;

            // Detecção de punhos (cuff, wrist, rib)
            if (meshName.includes('cuff') || meshName.includes('wrist') || 
                meshName.includes('punho') || meshName.includes('rib_sleeve')) {
              targetColor = cuffColor || collarColor || secondaryColor;
              newMaterial = createDetailMaterial(targetColor, cuffStyle, false);
            }
            // Detecção de gola (collar, neck)
            else if (meshName.includes('collar') || meshName.includes('gola') || 
                     meshName.includes('neck') || meshName.includes('rib_collar')) {
              targetColor = collarColor || secondaryColor;
              newMaterial = createDetailMaterial(targetColor, collarStyle, true);
            }
            // Detecção de mangas (sleeve)
            else if (meshName.includes('sleeve') || meshName.includes('manga') || 
                     meshName.includes('arm')) {
              targetColor = sleeveColor || primaryColor;
              newMaterial = createMaterialWithPattern(targetColor, pattern);
            }
            // Corpo principal
            else {
              newMaterial = createMaterialWithPattern(targetColor, pattern);
            }

            child.material = newMaterial;
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        shirtGroup.add(wrapper);
        setLoading(false);

        // Re-adicionar textos
        if (playerNumber || playerName || sponsorText || customText) {
          setTimeout(() => {
            if (playerNumber) {
              const numberMesh = createNumberMesh(playerNumber);
              numberMesh.userData.isCustomText = true;
              wrapper.add(numberMesh);
            }
            if (playerName) {
              const nameMesh = createNameMesh(playerName);
              nameMesh.userData.isCustomText = true;
              wrapper.add(nameMesh);
            }
            if (sponsorText) {
              const sponsorMesh = createSponsorMesh(sponsorText);
              sponsorMesh.userData.isCustomText = true;
              wrapper.add(sponsorMesh);
            }
            if (customText) {
              const customMesh = createCustomMesh(customText);
              customMesh.userData.isCustomText = true;
              wrapper.add(customMesh);
            }
          }, 100);
        }
      },
      (xhr) => {
        const percent = xhr.total > 0 ? (xhr.loaded / xhr.total * 100) : 0;
        setLoadingProgress(percent);
      },
      (error) => {
        console.error('❌ Erro ao carregar novo modelo:', error);
        setLoading(false);
      }
    );
  }, [shirtModel]);

  // Função auxiliar para criar material com padrão (declarada antes de ser usada)
  // Função para criar material especial para gola/punho
  const createDetailMaterial = (baseColor, style, isCollar = false) => {
    const color = new THREE.Color(baseColor);
    
    if (style === 'solid') {
      return new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.6,
        metalness: 0.15,
        envMapIntensity: 0.8
      });
    }
    
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    if (style === 'striped') {
      // Listras finas para gola/punho
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      const stripeWidth = isCollar ? 8 : 12;
      for (let i = 0; i < 512; i += stripeWidth * 2) {
        ctx.fillRect(0, i, 512, stripeWidth);
      }
    } else if (style === 'ribbed') {
      // Textura canelada (efeito 3D)
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      const ribColor = new THREE.Color(baseColor).multiplyScalar(0.85).getStyle();
      for (let i = 0; i < 512; i += 6) {
        ctx.fillStyle = i % 12 === 0 ? ribColor : baseColor;
        ctx.fillRect(0, i, 512, 3);
      }
    } else if (style === 'contrast') {
      // Bordas contrastantes
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = accentColor;
      ctx.fillRect(0, 0, 512, 20);
      ctx.fillRect(0, 492, 512, 20);
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    
    return new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.6,
      metalness: 0.15,
      envMapIntensity: 0.8
    });
  };

  const createMaterialWithPattern = (baseColor, patternType) => {
    const color = new THREE.Color(baseColor);
    
    if (patternType === 'solid') {
      return new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.7,
        metalness: 0.1
      });
    }
    
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    // ========== PADRÕES LISTRADOS ==========
    if (patternType === 'striped') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      for (let i = 0; i < 512; i += 40) {
        ctx.fillRect(0, i, 512, 20);
      }
    } else if (patternType === 'striped-vertical') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      for (let i = 0; i < 512; i += 40) {
        ctx.fillRect(i, 0, 20, 512);
      }
    } else if (patternType === 'striped-thin') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      for (let i = 0; i < 512; i += 20) {
        ctx.fillRect(0, i, 512, 8);
      }
    } else if (patternType === 'striped-diagonal') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      ctx.rotate(Math.PI / 4);
      for (let i = -512; i < 1024; i += 40) {
        ctx.fillRect(i, -512, 20, 1536);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    } else if (patternType === 'striped-rainbow') {
      const colors = ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF', '#4B0082', '#9400D3'];
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = colors[i];
        ctx.fillRect(0, i * 73, 512, 73);
      }
    }
    
    // ========== GRADIENTES ==========
    else if (patternType === 'gradient') {
      const gradient = ctx.createLinearGradient(0, 0, 0, 512);
      gradient.addColorStop(0, baseColor);
      gradient.addColorStop(0.5, baseColor);
      gradient.addColorStop(1, secondaryColor);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 512, 512);
    } else if (patternType === 'gradient-radial') {
      const gradient = ctx.createRadialGradient(256, 256, 50, 256, 256, 300);
      gradient.addColorStop(0, baseColor);
      gradient.addColorStop(1, secondaryColor);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 512, 512);
    } else if (patternType === 'gradient-diagonal') {
      const gradient = ctx.createLinearGradient(0, 0, 512, 512);
      gradient.addColorStop(0, baseColor);
      gradient.addColorStop(1, secondaryColor);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 512, 512);
    } else if (patternType === 'gradient-triple') {
      const gradient = ctx.createLinearGradient(0, 0, 0, 512);
      gradient.addColorStop(0, baseColor);
      gradient.addColorStop(0.5, accentColor);
      gradient.addColorStop(1, secondaryColor);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 512, 512);
    }
    
    // ========== BLOCOS E GEOMETRIA ==========
    else if (patternType === 'blocks') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = accentColor;
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillRect(256, 256, 256, 256);
    } else if (patternType === 'checkerboard') {
      const size = 64;
      for (let y = 0; y < 512; y += size) {
        for (let x = 0; x < 512; x += size) {
          ctx.fillStyle = ((x / size) + (y / size)) % 2 === 0 ? baseColor : secondaryColor;
          ctx.fillRect(x, y, size, size);
        }
      }
    } else if (patternType === 'diamonds') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      for (let y = 0; y < 512; y += 128) {
        for (let x = 0; x < 512; x += 128) {
          ctx.beginPath();
          ctx.moveTo(x + 64, y);
          ctx.lineTo(x + 128, y + 64);
          ctx.lineTo(x + 64, y + 128);
          ctx.lineTo(x, y + 64);
          ctx.closePath();
          ctx.fill();
        }
      }
    } else if (patternType === 'triangles') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      for (let y = 0; y < 512; y += 100) {
        for (let x = 0; x < 512; x += 100) {
          ctx.beginPath();
          ctx.moveTo(x + 50, y);
          ctx.lineTo(x + 100, y + 100);
          ctx.lineTo(x, y + 100);
          ctx.closePath();
          ctx.fill();
        }
      }
    } else if (patternType === 'hexagons') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      const size = 40;
      for (let y = 0; y < 512; y += size * 1.5) {
        for (let x = 0; x < 512; x += size * Math.sqrt(3)) {
          const offsetX = (y / (size * 1.5)) % 2 === 0 ? 0 : size * Math.sqrt(3) / 2;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i;
            ctx.lineTo(x + offsetX + size * Math.cos(angle), y + size * Math.sin(angle));
          }
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    
    // ========== PONTOS E CÍRCULOS ==========
    else if (patternType === 'dots') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      for (let y = 20; y < 512; y += 40) {
        for (let x = 20; x < 512; x += 40) {
          ctx.beginPath();
          ctx.arc(x, y, 10, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (patternType === 'dots-large') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      for (let y = 40; y < 512; y += 80) {
        for (let x = 40; x < 512; x += 80) {
          ctx.beginPath();
          ctx.arc(x, y, 25, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (patternType === 'circles') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 4;
      for (let y = 50; y < 512; y += 100) {
        for (let x = 50; x < 512; x += 100) {
          ctx.beginPath();
          ctx.arc(x, y, 30, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    } else if (patternType === 'bubbles') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      const sizes = [15, 25, 35, 20, 30];
      let idx = 0;
      for (let y = 50; y < 512; y += 80) {
        for (let x = 50; x < 512; x += 80) {
          ctx.beginPath();
          ctx.arc(x, y, sizes[idx % sizes.length], 0, Math.PI * 2);
          ctx.fill();
          idx++;
        }
      }
    }
    
    // ========== ONDAS E CURVAS ==========
    else if (patternType === 'waves') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 8;
      for (let y = 0; y < 512; y += 40) {
        ctx.beginPath();
        for (let x = 0; x < 512; x += 10) {
          const wave = Math.sin((x / 512) * Math.PI * 4) * 15;
          if (x === 0) ctx.moveTo(x, y + wave);
          else ctx.lineTo(x, y + wave);
        }
        ctx.stroke();
      }
    } else if (patternType === 'zigzag') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 6;
      for (let y = 0; y < 512; y += 50) {
        ctx.beginPath();
        for (let x = 0; x < 512; x += 25) {
          const yPos = y + ((x / 25) % 2 === 0 ? -15 : 15);
          if (x === 0) ctx.moveTo(x, yPos);
          else ctx.lineTo(x, yPos);
        }
        ctx.stroke();
      }
    } else if (patternType === 'chevron') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 10;
      for (let y = 0; y < 512; y += 60) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(128, y + 30);
        ctx.lineTo(256, y);
        ctx.lineTo(384, y + 30);
        ctx.lineTo(512, y);
        ctx.stroke();
      }
    }
    
    // ========== LINHAS E CRUZAMENTOS ==========
    else if (patternType === 'crosshatch') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 3;
      for (let i = 0; i < 512; i += 30) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }
    } else if (patternType === 'grid') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 2;
      for (let i = 0; i < 512; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }
    } else if (patternType === 'diagonal-lines') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 4;
      for (let i = -512; i < 1024; i += 30) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 512, 512);
        ctx.stroke();
      }
    }
    
    // ========== TEXTURAS ESPECIAIS ==========
    else if (patternType === 'camouflage') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      const colors = [secondaryColor, accentColor];
      for (let i = 0; i < 30; i++) {
        ctx.fillStyle = colors[i % 2];
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const w = Math.random() * 100 + 50;
        const h = Math.random() * 60 + 30;
        ctx.beginPath();
        ctx.ellipse(x, y, w, h, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (patternType === 'stars') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      for (let y = 40; y < 512; y += 80) {
        for (let x = 40; x < 512; x += 80) {
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
            const x1 = x + Math.cos(angle) * 20;
            const y1 = y + Math.sin(angle) * 20;
            const angle2 = (Math.PI * 2 * (i + 0.5)) / 5 - Math.PI / 2;
            const x2 = x + Math.cos(angle2) * 10;
            const y2 = y + Math.sin(angle2) * 10;
            if (i === 0) ctx.moveTo(x1, y1);
            else ctx.lineTo(x1, y1);
            ctx.lineTo(x2, y2);
          }
          ctx.closePath();
          ctx.fill();
        }
      }
    } else if (patternType === 'carbon-fiber') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      for (let y = 0; y < 512; y += 8) {
        for (let x = 0; x < 512; x += 8) {
          if ((x + y) % 16 === 0) {
            ctx.fillRect(x, y, 8, 8);
          }
        }
      }
    } else if (patternType === 'scales') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 2;
      const scaleSize = 30;
      for (let y = 0; y < 512; y += scaleSize / 2) {
        for (let x = 0; x < 512; x += scaleSize) {
          const offsetX = (y / (scaleSize / 2)) % 2 === 0 ? 0 : scaleSize / 2;
          ctx.beginPath();
          ctx.arc(x + offsetX, y, scaleSize / 2, 0, Math.PI);
          ctx.stroke();
        }
      }
    } else if (patternType === 'brick') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 4;
      const brickW = 100;
      const brickH = 40;
      for (let y = 0; y < 512; y += brickH) {
        const offset = (y / brickH) % 2 === 0 ? 0 : brickW / 2;
        for (let x = -brickW; x < 512; x += brickW) {
          ctx.strokeRect(x + offset, y, brickW, brickH);
        }
      }
    }
    
    // ========== PADRÕES MODERNOS ==========
    else if (patternType === 'geometric-modern') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      for (let y = 0; y < 512; y += 100) {
        for (let x = 0; x < 512; x += 100) {
          if ((x / 100 + y / 100) % 2 === 0) {
            ctx.fillRect(x, y, 50, 100);
            ctx.fillRect(x + 50, y + 50, 50, 50);
          }
        }
      }
    } else if (patternType === 'abstract') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = i % 2 === 0 ? secondaryColor : accentColor;
        ctx.beginPath();
        ctx.arc(Math.random() * 512, Math.random() * 512, Math.random() * 80 + 20, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (patternType === 'pixel-art') {
      const pixelSize = 32;
      for (let y = 0; y < 512; y += pixelSize) {
        for (let x = 0; x < 512; x += pixelSize) {
          const rand = Math.random();
          ctx.fillStyle = rand < 0.33 ? baseColor : rand < 0.66 ? secondaryColor : accentColor;
          ctx.fillRect(x, y, pixelSize, pixelSize);
        }
      }
    } else if (patternType === 'aztec') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      const size = 64;
      for (let y = 0; y < 512; y += size) {
        for (let x = 0; x < 512; x += size) {
          ctx.fillRect(x + size/4, y, size/2, size);
          ctx.fillRect(x, y + size/4, size, size/2);
        }
      }
    } else if (patternType === 'moroccan') {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = secondaryColor;
      for (let y = 0; y < 512; y += 80) {
        for (let x = 0; x < 512; x += 80) {
          ctx.beginPath();
          ctx.moveTo(x + 40, y);
          ctx.quadraticCurveTo(x + 60, y + 20, x + 40, y + 40);
          ctx.quadraticCurveTo(x + 20, y + 20, x + 40, y);
          ctx.fill();
        }
      }
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    
    return new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.7,
      metalness: 0.1
    });
  };

  // Função para adicionar personalizações (logos, textos, números)
  const addCustomizations = (parentGroup, modelScale) => {
    // Adicionar logos se existirem
    if (chestLogo) {
      addLogoToMesh(parentGroup, chestLogo, 'chest');
    }
    if (backLogo) {
      addLogoToMesh(parentGroup, backLogo, 'back');
    }
    if (sleeveLogo) {
      addLogoToMesh(parentGroup, sleeveLogo, 'sleeve');
    }

    // Adicionar número do jogador (se existir)
    if (playerNumber) {
      addNumber(parentGroup, playerNumber, modelScale);
    }
    
    // Adicionar nome do jogador (se existir)
    if (playerName) {
      addPlayerName(parentGroup, playerName, modelScale);
    }
    
    // Adicionar texto de patrocinador (se existir)
    if (sponsorText) {
      addSponsorText(parentGroup, sponsorText, modelScale);
    }
    
    // Adicionar texto personalizado (se existir)
    if (customText) {
      addCustomTextToShirt(parentGroup, customText, modelScale);
    }
  };

  // Função para adicionar logo ao modelo - COM CUBO DE TESTE VISÍVEL
  const addLogoToMesh = (modelGroup, logoDataUrl, position) => {
    console.log('🔵 INICIANDO addLogoToMesh:', position);
    
    if (!logoDataUrl || !modelGroup) {
      console.error('❌ Parâmetros inválidos');
      return;
    }
    
    const loader = new THREE.TextureLoader();
    loader.load(
      logoDataUrl,
      (logoTexture) => {
        console.log('✅✅✅ LOGO CARREGADO COM SUCESSO!');
        
        // CRIAR CUBO DE TESTE VISÍVEL
        const testGeometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
        const testMaterial = new THREE.MeshBasicMaterial({
          map: logoTexture,
          color: 0xffffff
        });
        const testCube = new THREE.Mesh(testGeometry, testMaterial);
        testCube.position.set(1, 0.5, 1); // Bem visível ao lado
        testCube.userData.isLogo = true;
        testCube.name = 'TestCube_' + position;
        modelGroup.add(testCube);
        console.log('🎲 CUBO DE TESTE ADICIONADO - VOCÊ DEVE VER UM CUBO COM O LOGO!');
        
        // Aplicar no uniforme também
        let uniformMesh = null;
        modelGroup.traverse((child) => {
          if (child.isMesh && !child.userData.isLogo && !child.userData.isStudioElement && !child.userData.isCustomText) {
            if (!uniformMesh) {
              uniformMesh = child;
            }
          }
        });
        
        if (!uniformMesh) {
          console.warn('⚠️ Mesh do uniforme não encontrada, mas CUBO DE TESTE foi adicionado');
          return;
        }
        
        console.log('✅ Mesh do uniforme encontrada:', uniformMesh.name);
        
        const currentMaterial = uniformMesh.material;
        const canvas = document.createElement('canvas');
        canvas.width = 2048;
        canvas.height = 2048;
        const ctx = canvas.getContext('2d');
        
        // Fundo
        if (currentMaterial.map && currentMaterial.map.image) {
          ctx.drawImage(currentMaterial.map.image, 0, 0, canvas.width, canvas.height);
        } else {
          ctx.fillStyle = currentMaterial.color ? currentMaterial.color.getStyle() : '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        // Logo grande e visível
        const logoSize = 600;
        const aspectRatio = logoTexture.image.width / logoTexture.image.height;
        const logoWidth = logoSize;
        const logoHeight = logoSize / aspectRatio;
        
        const logoX = canvas.width / 2;
        const logoY = canvas.height / 3;
        
        ctx.drawImage(
          logoTexture.image,
          logoX - logoWidth / 2,
          logoY - logoHeight / 2,
          logoWidth,
          logoHeight
        );
        
        const combinedTexture = new THREE.CanvasTexture(canvas);
        combinedTexture.needsUpdate = true;
        
        const newMaterial = currentMaterial.clone();
        newMaterial.map = combinedTexture;
        newMaterial.needsUpdate = true;
        
        uniformMesh.material = newMaterial;
        uniformMesh.material.needsUpdate = true;
        
        console.log('✅ Material atualizado no uniforme');
      },
      (xhr) => {
        const percent = xhr.total ? Math.round(xhr.loaded / xhr.total * 100) : 0;
        console.log('⏳ Carregando logo:', percent + '%');
      },
      (error) => {
        console.error('❌ ERRO:', error);
      }
    );
  };

  // Adicionar número grande
  const addNumber = (group, number, scale) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    // Definir tamanho baseado em numberSize
    let fontSize = 300;
    if (numberSize === 'small') fontSize = 200;
    if (numberSize === 'medium') fontSize = 250;
    
    ctx.fillStyle = accentColor;
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(number, 256, 256);
    
    // Adicionar contorno
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeText(number, 256, 256);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({ 
      map: texture, 
      transparent: true,
      side: THREE.DoubleSide
    });
    
    const geometry = new THREE.PlaneGeometry(1.5, 1.5);
    const mesh = new THREE.Mesh(geometry, material);
    
    // Posicionar nas costas ou frente
    if (textPosition === 'back' || textPosition === 'both') {
      mesh.position.set(0, 0.3, -0.3);
      group.add(mesh);
    }
    
    if (textPosition === 'front' || textPosition === 'both') {
      const frontMesh = mesh.clone();
      frontMesh.position.set(0, -0.2, 0.3);
      frontMesh.rotation.y = Math.PI;
      frontMesh.scale.set(0.4, 0.4, 0.4);
      group.add(frontMesh);
    }
  };

  // Adicionar nome do jogador
  const addPlayerName = (group, name, scale) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = accentColor;
    ctx.font = 'bold 100px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name.toUpperCase(), 512, 128);
    
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.strokeText(name.toUpperCase(), 512, 128);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({ 
      map: texture, 
      transparent: true,
      side: THREE.DoubleSide
    });
    
    const geometry = new THREE.PlaneGeometry(2, 0.5);
    const mesh = new THREE.Mesh(geometry, material);
    
    // Posicionar acima do número nas costas
    mesh.position.set(0, 1.2, -0.3);
    group.add(mesh);
  };

  // Adicionar texto de patrocinador
  const addSponsorText = (group, text, scale) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = secondaryColor;
    ctx.font = 'bold 80px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text.toUpperCase(), 512, 128);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({ 
      map: texture, 
      transparent: true,
      side: THREE.DoubleSide
    });
    
    const geometry = new THREE.PlaneGeometry(2, 0.4);
    const mesh = new THREE.Mesh(geometry, material);
    
    // Posicionar na frente (peito)
    mesh.position.set(0, 0.5, 0.3);
    mesh.rotation.y = Math.PI;
    group.add(mesh);
  };

  // Adicionar texto personalizado
  const addCustomTextToShirt = (group, text, scale) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = accentColor;
    ctx.font = 'bold 70px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 512, 128);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({ 
      map: texture, 
      transparent: true,
      side: THREE.DoubleSide
    });
    
    const geometry = new THREE.PlaneGeometry(2.5, 0.5);
    const mesh = new THREE.Mesh(geometry, material);
    
    // Posicionar embaixo do patrocinador
    mesh.position.set(0, -0.2, 0.3);
    mesh.rotation.y = Math.PI;
    group.add(mesh);
  };

  // Atualizar cores quando mudarem
  useEffect(() => {
    if (!mountRef.current) return;
    
    const scene = sceneRef.current;
    if (!scene) return;

    console.log('🎨 Atualizando cores e padrão:', primaryColor, secondaryColor, pattern);
    
    // Encontrar todos os meshes na cena e atualizar cores e padrões
    scene.traverse((child) => {
      if (child.isMesh && child.material && !child.userData.isCustomText && !child.userData.isStudioElement) {
        const meshName = child.name.toLowerCase();
        let targetColor = primaryColor;
        let newMaterial;
        
        // Aplicar cores e estilos baseado no nome do mesh
        // Detecção de punhos
        if (meshName.includes('cuff') || meshName.includes('wrist') || 
            meshName.includes('punho') || meshName.includes('rib_sleeve')) {
          targetColor = cuffColor || collarColor || secondaryColor;
          newMaterial = createDetailMaterial(targetColor, cuffStyle, false);
        }
        // Detecção de gola
        else if (meshName.includes('collar') || meshName.includes('gola') || 
                 meshName.includes('neck') || meshName.includes('rib_collar')) {
          targetColor = collarColor || secondaryColor;
          newMaterial = createDetailMaterial(targetColor, collarStyle, true);
        }
        // Detecção de mangas
        else if (meshName.includes('sleeve') || meshName.includes('manga') || 
                 meshName.includes('arm')) {
          targetColor = sleeveColor || primaryColor;
          newMaterial = createMaterialWithPattern(targetColor, pattern);
        }
        // Corpo principal
        else {
          newMaterial = createMaterialWithPattern(targetColor, pattern);
        }
        
        // Preservar propriedades de sombra
        child.material = newMaterial;
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [primaryColor, secondaryColor, accentColor, sleeveColor, collarColor, cuffColor, pattern, collarStyle, cuffStyle]);

  // Atualizar textos quando mudarem
  useEffect(() => {
    if (!mountRef.current) return;
    
    const scene = sceneRef.current;
    if (!scene) return;

    console.log('✏️ Atualizando textos...');
    
    // Remover textos antigos
    const textMeshes = [];
    scene.traverse((child) => {
      if (child.userData && child.userData.isCustomText) {
        textMeshes.push(child);
      }
    });
    
    textMeshes.forEach(mesh => {
      if (mesh.parent) {
        mesh.parent.remove(mesh);
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (mesh.material.map) mesh.material.map.dispose();
          mesh.material.dispose();
        }
      }
    });
    
    // Adicionar novos textos
    const shirtGroup = scene.children.find(child => child.type === 'Group');
    if (shirtGroup) {
      // Encontrar o wrapper do modelo ou usar o próprio grupo
      const wrapper = shirtGroup.children.find(child => child.type === 'Group') || shirtGroup;
      
      if (playerNumber) {
        const numberMesh = createNumberMesh(playerNumber);
        numberMesh.userData.isCustomText = true;
        wrapper.add(numberMesh);
      }
      
      if (playerName) {
        const nameMesh = createNameMesh(playerName);
        nameMesh.userData.isCustomText = true;
        wrapper.add(nameMesh);
      }
      
      if (sponsorText) {
        const sponsorMesh = createSponsorMesh(sponsorText);
        sponsorMesh.userData.isCustomText = true;
        wrapper.add(sponsorMesh);
      }
      
      if (customText) {
        const customMesh = createCustomMesh(customText);
        customMesh.userData.isCustomText = true;
        wrapper.add(customMesh);
      }
    }
  }, [playerName, playerNumber, sponsorText, customText, textPosition, numberSize, accentColor]);

  // Controlar rotação automática
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Atualizar ref de logoSettings
  useEffect(() => {
    logoSettingsRef.current = logoSettings;
  }, [logoSettings]);

  // Atualizar logos quando mudarem
  useEffect(() => {
    if (!sceneRef.current || !wrapperRef.current) {
      console.log('⚠️ Scene ou wrapper não disponível ainda');
      return;
    }

    console.log('🖼️ useEffect logos disparado');
    console.log('🖼️ Logos:', { chest: !!chestLogo, back: !!backLogo, sleeve: !!sleeveLogo });
    
    const scene = sceneRef.current;
    const wrapper = wrapperRef.current;

    // Remover logos antigos de forma segura
    const logosToRemove = [];
    scene.traverse((child) => {
      if (child && child.userData && child.userData.isLogo) {
        logosToRemove.push(child);
      }
    });
    
    logosToRemove.forEach(logo => {
      if (logo.geometry) logo.geometry.dispose();
      if (logo.material) {
        if (logo.material.map) logo.material.map.dispose();
        logo.material.dispose();
      }
      if (logo.parent) logo.parent.remove(logo);
    });
    console.log('🗑️ Removidos', logosToRemove.length, 'logos antigos');

    // Adicionar novos logos IMEDIATAMENTE
    if (chestLogo) {
      console.log('👔 Adicionando logo PEITO');
      addLogoToMesh(wrapper, chestLogo, 'chest');
    }
    if (backLogo) {
      console.log('👔 Adicionando logo COSTAS');
      addLogoToMesh(wrapper, backLogo, 'back');
    }
    if (sleeveLogo) {
      console.log('👔 Adicionando logo MANGA');
      addLogoToMesh(wrapper, sleeveLogo, 'sleeve');
    }
  }, [chestLogo, backLogo, sleeveLogo, logoSettings]);

  // Funções auxiliares para criar meshes de texto
  const createNumberMesh = (number) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    let fontSize = 300;
    if (numberSize === 'small') fontSize = 200;
    if (numberSize === 'medium') fontSize = 250;
    
    ctx.fillStyle = accentColor;
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(number, 256, 256);
    
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeText(number, 256, 256);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({ 
      map: texture, 
      transparent: true,
      side: THREE.DoubleSide
    });
    
    const geometry = new THREE.PlaneGeometry(1.5, 1.5);
    const mesh = new THREE.Mesh(geometry, material);
    
    if (textPosition === 'back' || textPosition === 'both') {
      mesh.position.set(0, 0.3, -0.3);
    }
    
    return mesh;
  };

  const createNameMesh = (name) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = accentColor;
    ctx.font = 'bold 100px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name.toUpperCase(), 512, 128);
    
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.strokeText(name.toUpperCase(), 512, 128);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({ 
      map: texture, 
      transparent: true,
      side: THREE.DoubleSide
    });
    
    const geometry = new THREE.PlaneGeometry(2, 0.5);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, 1.2, -0.3);
    
    return mesh;
  };

  const createSponsorMesh = (text) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = secondaryColor;
    ctx.font = 'bold 80px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text.toUpperCase(), 512, 128);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({ 
      map: texture, 
      transparent: true,
      side: THREE.DoubleSide
    });
    
    const geometry = new THREE.PlaneGeometry(2, 0.4);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, 0.5, 0.3);
    mesh.rotation.y = Math.PI;
    
    return mesh;
  };

  const createCustomMesh = (text) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = accentColor;
    ctx.font = 'bold 70px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 512, 128);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({ 
      map: texture, 
      transparent: true,
      side: THREE.DoubleSide
    });
    
    const geometry = new THREE.PlaneGeometry(2.5, 0.5);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, -0.2, 0.3);
    mesh.rotation.y = Math.PI;
    
    return mesh;
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '500px' }}>
      <div 
        ref={mountRef} 
        style={{ 
          width: '100%', 
          height: '100%',
          borderRadius: '8px',
          border: '2px solid #ddd',
          backgroundColor: '#f5f5f5'
        }} 
      />
      {loading && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          borderRadius: '8px',
          zIndex: 10
        }}>
          <div style={{
            width: '60px',
            height: '60px',
            border: '4px solid #f3f3f3',
            borderTop: '4px solid #3498db',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
          <p style={{ marginTop: '20px', fontSize: '18px', fontWeight: '500' }}>
            Carregando modelo 3D...
          </p>
          <p style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
            {loadingProgress.toFixed(0)}%
          </p>
          {error && (
            <p style={{ marginTop: '10px', fontSize: '12px', color: 'red' }}>
              Erro: {error}
            </p>
          )}
        </div>
      )}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default Shirt3DViewerNew;
