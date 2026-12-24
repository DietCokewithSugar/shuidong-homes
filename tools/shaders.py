"""Optional Linux EGL/GLES2 smoke test for the embedded shader pair, using Mesa."""
import ctypes as c,re
from pathlib import Path
egl=c.CDLL('libEGL.so.1')
gles=c.CDLL('libGLESv2.so.2')
P=c.c_void_p
I=c.c_int
def bind(name,t,*args):
 fn=getattr(egl if name.startswith('egl') else gles,name)
 fn.argtypes=args;fn.restype=t;return fn
def arr(*x):return (I*len(x))(*x)
d=bind('eglGetPlatformDisplay',P,I,P,P)(0x31DD,None,None)
assert d and bind('eglInitialize',I,P,P,P)(d,None,None)
config=P();n=I()
assert bind('eglChooseConfig',I,P,P,P,I,P)(d,arr(0x3033,1,0x3040,4,0x3038),c.byref(config),1,c.byref(n)) and n.value
ctx=bind('eglCreateContext',P,P,P,P,P)(d,config,None,arr(0x3098,2,0x3038))
assert ctx and bind('eglMakeCurrent',I,P,P,P,P)(d,None,None,ctx)
program=gles.glCreateProgram()
src=(Path(__file__).resolve().parents[1]/'src/model.js').read_text()
for kind,id in [('VERTEX',0x8b31),('FRAGMENT',0x8b30)]:
 shader=gles.glCreateShader(id)
 code=c.c_char_p(re.search(r"gl\."+kind+r"_SHADER,'([^']+)'",src).group(1).encode())
 gles.glShaderSource(shader,1,c.byref(code),None);gles.glCompileShader(shader)
 gles.glGetShaderiv(shader,0x8b81,c.byref(n));assert n.value
 gles.glAttachShader(program,shader)
gles.glLinkProgram(program)
gles.glGetProgramiv(program,0x8b82,c.byref(n));assert n.value
print('GLES2 shader pair compiled and linked')

