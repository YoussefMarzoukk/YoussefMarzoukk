import * as THREE from 'three';

const planetStyles = [
  {
    color: '#79d6ff',
    base: '#172856',
    middle: '#1c86c8',
    high: '#b3f8ff',
    size: 1.54,
    tilt: -0.29,
  },
  {
    color: '#ffb361',
    base: '#551c54',
    middle: '#ed6838',
    high: '#fff6b7',
    size: 1.34,
    tilt: 0.32,
  },
  {
    color: '#a9f8d9',
    base: '#22184e',
    middle: '#1cb597',
    high: '#d7fff0',
    size: 1.04,
    tilt: -0.17,
  },
];

const vertexShader = `
  varying vec3 surface;
  varying vec3 norm;
  varying vec3 eye;
  void main() {
    surface = position;
    norm = normalMatrix * normal;
    vec4 v = modelViewMatrix * vec4(position,1.);
    eye = -v.xyz;
    gl_Position = projectionMatrix * v;
  }`;
const texture = document.createElement('canvas');
texture.width = texture.height = 256;
const ctx = texture.getContext('2d');
const pixels = ctx.createImageData(256, 256);
let seed = 92;
function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
for (let i = 0; i < pixels.data.length; i += 4) {
  const grey = Math.floor(255 * random());
  pixels.data.set([grey, grey, grey, 255], i);
}
ctx.putImageData(pixels, 0, 0);
const noise = new THREE.CanvasTexture(texture);
noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
const fragmentShader = `
  varying vec3 surface;
  varying vec3 norm;
  varying vec3 eye;
  uniform sampler2D noise;
  uniform vec3 deep,mid,ice,glow;
  uniform float offset;
  float clouds(vec2 p) {
    float value = 0.;
    float weight = .54;
    for(int i=0; i<6; i++) {
      value += weight * texture2D(noise,p/256.).r;
      p = mat2(1.58,1.24,-1.24,1.58)*p+12.2;
      weight *= .5;
    }
    return value;
  }
  void main() {
    vec3 n=normalize(norm), v=normalize(eye);
    vec2 uv=vec2(surface.x+.63*surface.z, surface.y-.3*surface.x);
    uv=uv*vec2(5.,12.)+offset;
    float a=clouds(uv*.54);
    float b=clouds(uv+vec2(4.*a,a*5.));
    float c=clouds(uv*2.+b*3.);
    float f=.63*b+.37*c;
    vec3 color=mix(deep,mid,smoothstep(.26,.7,f));
    color=mix(color,ice,smoothstep(.51,.7,f)*.88);
    color+=ice*.48*pow(1.-abs(sin(23.*(f+.17*a))),6.)*smoothstep(.32,.6,f);
    float diffuse=dot(n,normalize(vec3(-.75,.63,.34)));
    float light=smoothstep(-.21,.68,diffuse);
    float edge=pow(1.-max(0.,dot(n,v)),3.);
    color*=.095+light*.87;
    color+=glow*edge*(.55+.87*light);
    color+=ice*.58*pow(edge,3.8);
    color+=vec3(.25,.14,.08)*pow(max(0.,diffuse),4.);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`;

export { planetStyles, vertexShader, fragmentShader, noise, random };
