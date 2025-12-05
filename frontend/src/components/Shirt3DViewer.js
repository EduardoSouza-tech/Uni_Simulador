import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

const Shirt3DViewer = ({ 
  primaryColor = '#ffffff', 
  secondaryColor = '#000000', 
  accentColor = '#ff0000',
  shirtModel = 'basic',
  playerName = '',
  playerNumber = ''
}) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const shirtGroupRef = useRef(null);
  const materialsRef = useRef({});
  const [loading, setLoading] = React.useState(true);
  const [loadingProgress, setLoadingProgress] = React.useState(0);

  useEffect(() => {
    console.log('🚀 Shirt3DViewer - Componente montado!');
    console.log('📦 mountRef.current:', mountRef.current);
    
    if (!mountRef.current) {
      console.error('❌ mountRef.current é null!');
      return;
    }

    console.log('✅ mountRef existe, criando cena Three.js...');

    // Configurar cena
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);
    sceneRef.current = scene;
    console.log('✅ Cena criada');

    // Configurar câmera
    const camera = new THREE.PerspectiveCamera(
      50,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 1, 6);

    // Configurar renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    
    console.log('✅ Renderer criado:', renderer.domElement);
    console.log('📐 Tamanho do canvas:', mountRef.current.clientWidth, 'x', mountRef.current.clientHeight);
    
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;
    console.log('✅ Canvas adicionado ao DOM');

    // Controles de órbita
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 3;
    controls.maxDistance = 10;
    controls.target.set(0, 0.5, 0);
    controls.update();

    // Iluminação profissional fotorrealista
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // Key light (luz principal)
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(5, 10, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 50;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    scene.add(keyLight);

    // Fill light (luz de preenchimento)
    const fillLight = new THREE.DirectionalLight(0x88bbff, 0.4);
    fillLight.position.set(-5, 5, -5);
    scene.add(fillLight);

    // Rim light (luz de contorno)
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.6);
    rimLight.position.set(0, 3, -10);
    scene.add(rimLight);

    // Luz hemisférica para ambiente natural
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
    scene.add(hemiLight);

    // Criar camisa 3D
    const shirtGroup = new THREE.Group();
    shirtGroupRef.current = shirtGroup;
    scene.add(shirtGroup);

    // Criar geometria temporária imediatamente
    const tempGeometry = new THREE.CylinderGeometry(1, 1.1, 2.5, 32);
    const tempMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3498db'),
      roughness: 0.5,
      metalness: 0.2
    });
    const tempMesh = new THREE.Mesh(tempGeometry, tempMaterial);
    tempMesh.castShadow = true;
    tempMesh.receiveShadow = true;
    tempMesh.position.y = 0.5;
    shirtGroup.add(tempMesh);
    materialsRef.current.body = tempMaterial;
    console.log('🔵 Geometria temporária azul criada e adicionada à cena');

    // Tentar carregar modelo 3D GLB
    const loader = new GLTFLoader();
    loader.load(
      '/models/tshirt.glb',
      (gltf) => {
        console.log('✅ Modelo 3D carregado com sucesso!');
        setLoading(false);
        
        // Remover geometria temporária
        shirtGroup.clear();
        
        const model = gltf.scene;
        
        // Ajustar escala e posição
        model.scale.set(1, 1, 1);
        model.position.set(0, -1, 0);
        
        // Aplicar cores personalizadas aos materiais
        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            
            if (child.material) {
              const newMaterial = new THREE.MeshStandardMaterial({
                color: new THREE.Color(primaryColor),
                roughness: 0.8,
                metalness: 0.0
              });
              child.material = newMaterial;
              materialsRef.current.body = newMaterial;
            }
          }
        });
        
        shirtGroup.add(model);
        setLoading(false);
        console.log('✅ Modelo 3D GLB carregado com sucesso!');
        
        // Adicionar texto se existir
        if (playerName || playerNumber) {
          addText3DToModel(shirtGroup, playerName, playerNumber);
        }
      },
      (progress) => {
        if (progress.total > 0) {
          const percent = (progress.loaded / progress.total) * 100;
          setLoadingProgress(percent);
          console.log('⏳ Carregando modelo 3D:', percent.toFixed(0), '%');
        }
      },
      (error) => {
        console.error('❌ Erro ao carregar modelo 3D:', error);
        console.log('ℹ️ Usando geometria substituta');
      }
    );

    // Chão com sombra realista
    const groundGeometry = new THREE.PlaneGeometry(30, 30);
    const groundMaterial = new THREE.ShadowMaterial({ 
      opacity: 0.2,
      color: 0x000000 
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Animação
    let animationFrameId;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      
      // Rotação suave automática
      if (shirtGroup) {
        shirtGroup.rotation.y += 0.002;
      }
      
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
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
      controls.dispose();
    };
  }, [shirtModel]);

  // Atualizar cores quando mudarem
  useEffect(() => {
    if (!shirtGroupRef.current) return;

    // Percorrer todos os meshes e atualizar cores
    shirtGroupRef.current.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.color.setStyle(primaryColor);
        child.material.needsUpdate = true;
      }
    });
  }, [primaryColor, secondaryColor, accentColor]);

  // Função para criar camisa 3D REALISTA
  const createRealisticShirt3D = (group, model) => {
    group.clear();

    // Criar textura procedural de tecido
    const fabricTexture = createFabricTexture();
    
    // Material realista com textura de tecido
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(primaryColor),
      map: fabricTexture,
      roughness: 0.85,
      metalness: 0.0,
      bumpMap: fabricTexture,
      bumpScale: 0.005,
      side: THREE.DoubleSide
    });
    materialsRef.current.body = bodyMaterial;

    const collarMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(secondaryColor),
      map: fabricTexture,
      roughness: 0.9,
      metalness: 0.0,
      bumpMap: fabricTexture,
      bumpScale: 0.003
    });
    materialsRef.current.collar = collarMaterial;

    // CRIAR TORSO REALISTA usando LatheGeometry
    const torsoPoints = [];
    
    // Perfil do torso (lado direito, será rotacionado)
    // Y = altura, X = largura a partir do centro
    torsoPoints.push(new THREE.Vector2(0.0, 2.8));    // Topo do pescoço
    torsoPoints.push(new THREE.Vector2(0.3, 2.7));    // Base do pescoço
    torsoPoints.push(new THREE.Vector2(0.6, 2.5));    // Início dos ombros
    torsoPoints.push(new THREE.Vector2(1.1, 2.2));    // Ombros largos
    torsoPoints.push(new THREE.Vector2(1.15, 1.8));   // Peito superior
    torsoPoints.push(new THREE.Vector2(1.1, 1.2));    // Peito médio
    torsoPoints.push(new THREE.Vector2(1.0, 0.5));    // Peito inferior
    torsoPoints.push(new THREE.Vector2(0.9, -0.2));   // Início da cintura
    torsoPoints.push(new THREE.Vector2(0.75, -1.0));  // Cintura
    torsoPoints.push(new THREE.Vector2(0.8, -1.6));   // Quadril superior
    torsoPoints.push(new THREE.Vector2(0.85, -2.2));  // Quadril
    torsoPoints.push(new THREE.Vector2(0.85, -2.8));  // Base da camisa

    const torsoGeometry = new THREE.LatheGeometry(torsoPoints, 32);
    const torsoMesh = new THREE.Mesh(torsoGeometry, bodyMaterial);
    torsoMesh.castShadow = true;
    torsoMesh.receiveShadow = true;
    group.add(torsoMesh);

    // MANGAS REALISTAS
    const sleevePoints = [];
    sleevePoints.push(new THREE.Vector2(0.0, 0.6));
    sleevePoints.push(new THREE.Vector2(0.32, 0.55));
    sleevePoints.push(new THREE.Vector2(0.35, 0.3));
    sleevePoints.push(new THREE.Vector2(0.32, 0.0));
    sleevePoints.push(new THREE.Vector2(0.28, -0.3));
    sleevePoints.push(new THREE.Vector2(0.25, -0.6));

    const sleeveGeometry = new THREE.LatheGeometry(sleevePoints, 16);
    
    // Manga esquerda
    const leftSleeve = new THREE.Mesh(sleeveGeometry, bodyMaterial);
    leftSleeve.position.set(-1.4, 2.0, 0);
    leftSleeve.rotation.z = Math.PI / 2.5;
    leftSleeve.rotation.y = Math.PI / 8;
    leftSleeve.castShadow = true;
    group.add(leftSleeve);

    // Manga direita
    const rightSleeve = new THREE.Mesh(sleeveGeometry, bodyMaterial);
    rightSleeve.position.set(1.4, 2.0, 0);
    rightSleeve.rotation.z = -Math.PI / 2.5;
    rightSleeve.rotation.y = -Math.PI / 8;
    rightSleeve.castShadow = true;
    group.add(rightSleeve);

    materialsRef.current.sleeves = bodyMaterial;

    // GOLA EM V REALISTA
    const collarShape = new THREE.Shape();
    collarShape.moveTo(-0.4, 0);
    collarShape.lineTo(-0.5, -0.6);
    collarShape.lineTo(-0.35, -0.65);
    collarShape.lineTo(0, -0.8);
    collarShape.lineTo(0.35, -0.65);
    collarShape.lineTo(0.5, -0.6);
    collarShape.lineTo(0.4, 0);
    collarShape.lineTo(-0.4, 0);

    const collarGeometry = new THREE.ExtrudeGeometry(collarShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2
    });
    
    const collarMesh = new THREE.Mesh(collarGeometry, collarMaterial);
    collarMesh.position.set(0, 2.7, 1.0);
    collarMesh.rotation.x = -0.2;
    collarMesh.castShadow = true;
    group.add(collarMesh);

    // Detalhes específicos do modelo
    if (model === 'striped') {
      // Listras realistas que envolvem o torso
      const stripeMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(accentColor),
        map: fabricTexture,
        roughness: 0.85,
        metalness: 0.0
      });
      materialsRef.current.stripes = stripeMaterial;

      // Criar listras horizontais ao redor do torso
      for (let i = 0; i < 8; i++) {
        const yPos = 2.5 - (i * 0.6);
        const stripeGeometry = new THREE.TorusGeometry(1.1, 0.12, 8, 32);
        const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial);
        stripe.position.y = yPos;
        stripe.rotation.x = Math.PI / 2;
        stripe.castShadow = true;
        group.add(stripe);
      }
    } else if (model === 'collar') {
      // Gola Polo realista
      const poloCollarShape = new THREE.Shape();
      poloCollarShape.moveTo(-0.7, 0);
      poloCollarShape.lineTo(-0.7, 0.4);
      poloCollarShape.lineTo(0.7, 0.4);
      poloCollarShape.lineTo(0.7, 0);
      
      const poloCollarGeometry = new THREE.ExtrudeGeometry(poloCollarShape, {
        depth: 0.1,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02
      });
      
      const poloCollar = new THREE.Mesh(poloCollarGeometry, collarMaterial);
      poloCollar.position.set(0, 2.7, 1.05);
      poloCollar.rotation.x = -0.3;
      poloCollar.castShadow = true;
      group.add(poloCollar);

      // Abertura vertical da polo
      const openingGeometry = new THREE.BoxGeometry(0.1, 0.8, 0.15);
      const opening = new THREE.Mesh(openingGeometry, collarMaterial);
      opening.position.set(0, 2.2, 1.12);
      opening.castShadow = true;
      group.add(opening);

      // Botões realistas
      const buttonGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.05, 16);
      const buttonMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.2,
        metalness: 0.8
      });

      [0, 1, 2].forEach((i) => {
        const button = new THREE.Mesh(buttonGeometry, buttonMaterial);
        button.position.set(0, 2.4 - (i * 0.3), 1.15);
        button.rotation.x = Math.PI / 2;
        button.castShadow = true;
        group.add(button);
        
        // Furos dos botões
        const holeGeometry = new THREE.TorusGeometry(0.025, 0.008, 8, 12);
        const hole1 = new THREE.Mesh(holeGeometry, new THREE.MeshBasicMaterial({ color: 0x222222 }));
        hole1.position.set(-0.03, 2.4 - (i * 0.3), 1.17);
        group.add(hole1);
        
        const hole2 = new THREE.Mesh(holeGeometry, new THREE.MeshBasicMaterial({ color: 0x222222 }));
        hole2.position.set(0.03, 2.4 - (i * 0.3), 1.17);
        group.add(hole2);
      });
    }

    // Costuras realistas com curvas suaves
    const stitchMaterial = new THREE.LineBasicMaterial({ 
      color: 0x333333,
      linewidth: 1,
      opacity: 0.6,
      transparent: true
    });

    // Costuras laterais seguindo o contorno do torso
    const leftStitchCurve = new THREE.EllipseCurve(
      -1.05, 0.5,
      0.05, 2.5,
      0, 2 * Math.PI,
      false,
      0
    );
    const leftStitchPoints = leftStitchCurve.getPoints(50);
    const leftStitchGeometry = new THREE.BufferGeometry().setFromPoints(
      leftStitchPoints.map(p => new THREE.Vector3(p.x, p.y, 1.1))
    );
    const leftStitch = new THREE.Line(leftStitchGeometry, stitchMaterial);
    group.add(leftStitch);

    const rightStitchCurve = new THREE.EllipseCurve(
      1.05, 0.5,
      0.05, 2.5,
      0, 2 * Math.PI,
      false,
      0
    );
    const rightStitchPoints = rightStitchCurve.getPoints(50);
    const rightStitchGeometry = new THREE.BufferGeometry().setFromPoints(
      rightStitchPoints.map(p => new THREE.Vector3(p.x, p.y, 1.1))
    );
    const rightStitch = new THREE.Line(rightStitchGeometry, stitchMaterial);
    group.add(rightStitch);

    // Dobras e rugas sutis para realismo
    const wrinkleGeometry = new THREE.TorusGeometry(0.02, 0.005, 8, 16);
    const wrinkleMaterial = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.1
    });
    
    [-0.3, 0.3].forEach(x => {
      [0.8, 0.2, -0.5].forEach(y => {
        const wrinkle = new THREE.Mesh(wrinkleGeometry, wrinkleMaterial);
        wrinkle.position.set(x, y, 1.08);
        wrinkle.rotation.z = Math.random() * 0.5;
        wrinkle.scale.set(1, 0.3, 1);
        group.add(wrinkle);
      });
    });
  };

  // Função para criar textura procedural de tecido
  const createFabricTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Base do tecido
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 512);

    // Criar padrão de trama do tecido
    const imageData = ctx.getImageData(0, 0, 512, 512);
    const data = imageData.data;

    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 512; x++) {
        const i = (y * 512 + x) * 4;
        
        // Padrão de trama cruzada
        const noise = Math.random() * 10;
        const weaveX = Math.sin(x * 0.5) * 3;
        const weaveY = Math.sin(y * 0.5) * 3;
        const weave = weaveX + weaveY + noise;
        
        data[i] = 255 - weave;     // R
        data[i + 1] = 255 - weave; // G
        data[i + 2] = 255 - weave; // B
        data[i + 3] = 255;         // A
      }
    }

    ctx.putImageData(imageData, 0, 0);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);
    
    return texture;
  };

  // Função para adicionar texto 3D ao modelo GLB
  const addText3DToModel = (group, name, number) => {
    // Criar canvas para texto
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 1024;
    canvas.height = 512;

    context.fillStyle = '#ffffff';
    context.font = 'bold 80px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';

    if (name) {
      context.fillText(name.toUpperCase(), 512, 200);
    }
    
    if (number) {
      context.font = 'bold 140px Arial';
      context.fillText(number, 512, 350);
    }

    const texture = new THREE.CanvasTexture(canvas);
    const textMaterial = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true
    });

    const textGeometry = new THREE.PlaneGeometry(2, 1);
    const textMesh = new THREE.Mesh(textGeometry, textMaterial);
    textMesh.position.set(0, 0.2, 0.6);
    group.add(textMesh);
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '500px' }}>
      <div 
        ref={mountRef} 
        style={{ 
          width: '100%', 
          height: '100%',
          borderRadius: '8px',
          overflow: 'hidden',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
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
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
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
          <p style={{
            marginTop: '20px',
            fontSize: '18px',
            color: '#333',
            fontWeight: '500'
          }}>
            Carregando modelo 3D...
          </p>
          <p style={{
            marginTop: '10px',
            fontSize: '14px',
            color: '#666'
          }}>
            {loadingProgress.toFixed(0)}%
          </p>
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

export default Shirt3DViewer;
