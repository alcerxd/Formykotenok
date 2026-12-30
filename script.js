
document.addEventListener('DOMContentLoaded', function () {

    // =====================================
    // 1. ЭЛЕМЕНТЫ СТРАНИЦЫ
    // =====================================

    const giftButton = document.getElementById('giftButton');
    const giftContent = document.getElementById('giftContent');
    const letterButton = document.getElementById('letterButton');
    const letter = document.getElementById('letter');
    const intro = document.getElementById('intro');

    if (!giftButton || !giftContent || !letterButton || !letter || !intro) {
        console.error('Не найдены необходимые элементы HTML.');
        return;
    }

    giftContent.style.display = 'none';
    letter.style.display = 'none';

    giftButton.addEventListener('click', function () {
        intro.style.display = 'none';
        giftContent.style.display = 'block';

        setTimeout(function () {
            giftContent.classList.add('visible');
        }, 50);
    });

    letterButton.addEventListener('click', function () {
        letter.style.display = 'block';
        letter.classList.add('visible');
        letterButton.style.display = 'none';

        letter.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    });


    // =====================================
    // 2. ПРОВЕРКА THREE.JS
    // =====================================

    if (typeof THREE === 'undefined') {
        console.error('Three.js не загрузился.');
        return;
    }

    const canvas = document.getElementById('scene');

    if (!canvas) {
        console.error('Не найден canvas.');
        return;
    }


    // =====================================
    // 3. СЦЕНА И КАМЕРА
    // =====================================

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050505);

    const camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    camera.position.set(0, 0.1, 11);

    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);


    // =====================================
    // 4. ОСВЕЩЕНИЕ
    // =====================================

    scene.add(new THREE.AmbientLight(0xffffff, 1.5));

    const mainLight = new THREE.PointLight(0xffeee8, 75, 30);
    mainLight.position.set(-2, 5, 6);
    scene.add(mainLight);

    const sideLight = new THREE.PointLight(0xffffff, 35, 25);
    sideLight.position.set(4, 1, 4);
    scene.add(sideLight);

    const greenLight = new THREE.PointLight(0x1b8c46, 25, 20);
    greenLight.position.set(-4, -1, 3);
    scene.add(greenLight);


    // =====================================
    // 5. БУКЕТ
    // =====================================

    const bouquet = new THREE.Group();
    scene.add(bouquet);

    const petalMaterial = new THREE.MeshStandardMaterial({
        color: 0xfff8f3,
        roughness: 0.38,
        metalness: 0.01,
        side: THREE.DoubleSide
    });

    const innerPetalMaterial = new THREE.MeshStandardMaterial({
        color: 0xffe9e2,
        roughness: 0.42,
        side: THREE.DoubleSide
    });

    const greenMaterial = new THREE.MeshStandardMaterial({
        color: 0x286b37,
        roughness: 0.8
    });

    const leafMaterial = new THREE.MeshStandardMaterial({
        color: 0x328348,
        roughness: 0.7,
        side: THREE.DoubleSide
    });


    // =====================================
    // 6. ГЕОМЕТРИЯ ЛЕПЕСТКА
    // =====================================

    function createPetalGeometry(length, width, curl) {

        const geometry = new THREE.BufferGeometry();

        const vertices = [];
        const indices = [];

        const rows = 12;
        const columns = 12;

        for (let i = 0; i <= rows; i++) {

            const t = i / rows;

            for (let j = 0; j <= columns; j++) {

                const s = (j / columns) * 2 - 1;

                const petalWidth =
                    width * Math.pow(Math.sin(t * Math.PI), 0.65) + 0.012;

                const x = t * length;

                const y = s * petalWidth;

                const z =
                    0.025 +
                    curl * t +
                    0.075 * s * s +
                    0.035 * Math.sin(t * Math.PI);

                vertices.push(x, y, z);
            }
        }

        for (let i = 0; i < rows; i++) {

            for (let j = 0; j < columns; j++) {

                const a = i * (columns + 1) + j;
                const b = a + columns + 1;

                indices.push(a, b, a + 1);
                indices.push(b, b + 1, a + 1);
            }
        }

        geometry.setAttribute(
            'position',
            new THREE.Float32BufferAttribute(vertices, 3)
        );

        geometry.setIndex(indices);
        geometry.computeVertexNormals();

        return geometry;
    }


    // =====================================
    // 7. СОЗДАНИЕ ОДНОЙ РОЗЫ
    // =====================================

    function createRose(x, y, z, scale) {

        const rose = new THREE.Group();

        // Внешние лепестки
        for (let i = 0; i < 9; i++) {

            const angle = (i / 9) * Math.PI * 2;

            const petal = new THREE.Mesh(
                createPetalGeometry(0.43, 0.19, 0.12),
                petalMaterial
            );

            petal.rotation.z = angle;
            petal.rotation.x = Math.sin(angle) * 0.08;

            petal.position.set(
                Math.cos(angle) * 0.02,
                Math.sin(angle) * 0.02,
                0
            );

            rose.add(petal);
        }

        // Средний слой
        for (let i = 0; i < 7; i++) {

            const angle = (i / 7) * Math.PI * 2 + 0.35;

            const petal = new THREE.Mesh(
                createPetalGeometry(0.34, 0.15, 0.16),
                petalMaterial
            );

            petal.rotation.z = angle;
            petal.position.set(
                Math.cos(angle) * 0.025,
                Math.sin(angle) * 0.025,
                0.055
            );

            rose.add(petal);
        }

        // Внутренние закрученные лепестки
        for (let i = 0; i < 6; i++) {

            const angle = (i / 6) * Math.PI * 2;

            const petal = new THREE.Mesh(
                createPetalGeometry(0.23, 0.12, 0.20),
                innerPetalMaterial
            );

            petal.rotation.z = angle + 0.5;
            petal.position.set(
                Math.cos(angle) * 0.035,
                Math.sin(angle) * 0.035,
                0.11
            );

            rose.add(petal);
        }

        // Центр бутона
        const center = new THREE.Mesh(
            new THREE.SphereGeometry(0.09, 16, 16),
            innerPetalMaterial
        );

        center.position.z = 0.17;
        center.scale.set(1, 1, 0.8);

        rose.add(center);

        // Зелёное основание цветка
        const calyx = new THREE.Mesh(
            new THREE.ConeGeometry(0.15, 0.22, 7),
            greenMaterial
        );

        calyx.rotation.x = Math.PI;
        calyx.position.z = -0.12;

        rose.add(calyx);

        rose.position.set(x, y, z);
        rose.scale.setScalar(scale);

        return rose;
    }


    // =====================================
    // 8. СТЕБЛИ
    // =====================================

    function createStemBetween(start, end) {

        const direction = new THREE.Vector3().subVectors(end, start);

        const length = direction.length();

        const stem = new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.025,
                0.035,
                length,
                8
            ),
            greenMaterial
        );

        stem.position.copy(start).add(end).multiplyScalar(0.5);

        stem.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            direction.normalize()
        );

        bouquet.add(stem);
    }


    // =====================================
    // 9. ЛИСТЬЯ
    // =====================================

    function createLeaf(x, y, z, angle, scale) {

        const leaf = new THREE.Mesh(
            createPetalGeometry(0.48, 0.15, 0.02),
            leafMaterial
        );

        leaf.position.set(x, y, z);
        leaf.rotation.z = angle;
        leaf.scale.setScalar(scale);

        bouquet.add(leaf);
    }


    // =====================================
    // 10. РАСПОЛОЖЕНИЕ 9 РОЗ
    // =====================================

    const flowers = [
        [-1.35, 1.35, 0.1, 0.85],
        [-0.70, 1.85, 0.2, 0.95],
        [ 0.00, 2.05, 0.1, 1.00],
        [ 0.70, 1.85, 0.2, 0.95],
        [ 1.35, 1.35, 0.1, 0.85],

        [-1.00, 0.70, 0.3, 0.90],
        [-0.35, 0.95, 0.4, 0.95],
        [ 0.35, 0.95, 0.4, 0.95],
        [ 1.00, 0.70, 0.3, 0.90]
    ];

    const bouquetBase = new THREE.Vector3(0, -2.0, 0);

    flowers.forEach(function (flower, index) {

        const x = flower[0];
        const y = flower[1];
        const z = flower[2];
        const scale = flower[3];

        bouquet.add(createRose(x, y, z, scale));

        const start = new THREE.Vector3(x, y - 0.12, z - 0.1);

        const end = new THREE.Vector3(
            x * 0.12,
            bouquetBase.y,
            z * 0.3
        );

        createStemBetween(start, end);

        // Листья по обе стороны стеблей
        createLeaf(
            x * 0.75 - 0.15,
            y - 0.75,
            z + 0.1,
            -0.65,
            0.8
        );

        createLeaf(
            x * 0.55 + 0.15,
            y - 1.1,
            z + 0.15,
            0.65,
            0.75
        );

        if (index % 2 === 0) {

            createLeaf(
                x * 0.35,
                y - 1.4,
                z + 0.2,
                -0.3,
                0.65
            );
        }

    });


    // =====================================
    // 11. АТЛАСНАЯ ЛЕНТА
    // =====================================

    const ribbonMaterial = new THREE.MeshStandardMaterial({
        color: 0xb9a1c9,
        roughness: 0.3,
        metalness: 0.12
    });

    // Основная лента вокруг стеблей
    const ribbon = new THREE.Mesh(
        new THREE.TorusGeometry(0.48, 0.065, 12, 48),
        ribbonMaterial
    );

    ribbon.position.set(0, -1.45, 0.35);
    ribbon.rotation.x = Math.PI / 2;
    ribbon.scale.set(1, 0.7, 0.7);

    bouquet.add(ribbon);

    // Левое ушко банта
    const leftBow = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.065, 12, 32),
        ribbonMaterial
    );

    leftBow.position.set(-0.28, -1.35, 0.42);
    leftBow.scale.set(1.3, 0.7, 0.5);
    leftBow.rotation.z = 0.5;

    bouquet.add(leftBow);

    // Правое ушко банта
    const rightBow = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.065, 12, 32),
        ribbonMaterial
    );

    rightBow.position.set(0.28, -1.35, 0.42);
    rightBow.scale.set(1.3, 0.7, 0.5);
    rightBow.rotation.z = -0.5;

    bouquet.add(rightBow);

    // Узел банта
    const bowCenter = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 16, 16),
        ribbonMaterial
    );

    bowCenter.position.set(0, -1.35, 0.48);

    bouquet.add(bowCenter);


    // =====================================
    // 12. ПАДАЮЩИЕ ЧАСТИЦЫ
    // =====================================

    const particles = new THREE.Group();

    for (let i = 0; i < 100; i++) {

        const particle = new THREE.Mesh(
            new THREE.SphereGeometry(
                0.015 + Math.random() * 0.025,
                6,
                6
            ),
            new THREE.MeshBasicMaterial({
                color: 0xffe9dc,
                transparent: true,
                opacity: 0.7
            })
        );

        particle.position.set(
            (Math.random() - 0.5) * 8,
            (Math.random() - 0.5) * 7,
            (Math.random() - 0.5) * 4
        );

        particles.add(particle);
    }

    scene.add(particles);


    // =====================================
    // 13. АНИМАЦИЯ
    // =====================================

    let time = 0;

    function animate() {

        requestAnimationFrame(animate);

        time += 0.01;

        bouquet.rotation.y = Math.sin(time * 0.45) * 0.16;

        bouquet.rotation.z = Math.sin(time * 0.3) * 0.025;

        bouquet.position.y = Math.sin(time) * 0.06;

        particles.rotation.y += 0.0008;

        renderer.render(scene, camera);
    }

    animate();


    // =====================================
    // 14. АДАПТАЦИЯ ЭКРАНА
    // =====================================

    window.addEventListener('resize', function () {

        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();

        renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );

        renderer.setPixelRatio(
            Math.min(window.devicePixelRatio, 2)
        );

    });

});
