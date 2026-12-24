// Acrescenta ao projeto Android gerado pelo Capacitor as partes nativas do Peão Passado:
// o widget da tela inicial e a ponte que o app usa para atualizá-lo.
// Roda depois de `npx cap add android` e `npx cap sync android`.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, 'native', 'android');
const APP = path.join(ROOT, 'android', 'app', 'src', 'main');
const PKG = path.join(APP, 'java', 'app', 'lancealance', 'coach');

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) copyDir(a, b); else fs.copyFileSync(a, b);
  }
}
function must(cond, msg) { if (!cond) { console.error('android-native: ' + msg); process.exit(1); } }

must(fs.existsSync(PKG), 'pasta do pacote não encontrada: ' + PKG);
copyDir(path.join(SRC, 'java'), PKG);
copyDir(path.join(SRC, 'res'), path.join(APP, 'res'));

// MainActivity: registra o plugin local antes de o Capacitor iniciar
const maPath = path.join(PKG, 'MainActivity.java');
let ma = fs.readFileSync(maPath, 'utf8');
if (!ma.includes('LalWidgetPlugin')) {
  must(/public class MainActivity extends BridgeActivity\s*\{\s*\}/.test(ma), 'MainActivity em formato inesperado');
  ma = ma.replace(/public class MainActivity extends BridgeActivity\s*\{\s*\}/, [
    'public class MainActivity extends BridgeActivity {',
    '    @Override',
    '    public void onCreate(android.os.Bundle savedInstanceState) {',
    '        registerPlugin(LalWidgetPlugin.class);',
    '        super.onCreate(savedInstanceState);',
    '        // seta de voltar do sistema: quem decide é o app (src/voltar.js); só no Início ela leva à tela inicial do celular',
    '        getOnBackPressedDispatcher().addCallback(this, new androidx.activity.OnBackPressedCallback(true) {',
    '            @Override',
    '            public void handleOnBackPressed() {',
    '                final android.webkit.WebView wv = getBridge() == null ? null : getBridge().getWebView();',
    '                if (wv == null) { moveTaskToBack(true); return; }',
    '                wv.evaluateJavascript("(function(){try{return window.__voltar?(window.__voltar()?1:0):0}catch(e){return 0}})()", r -> { if (!"1".equals(r)) moveTaskToBack(true); });',
    '            }',
    '        });',
    '    }',
    '',
    '    @Override',
    '    public void onPause() {',
    '        super.onPause();',
    '        LalWidget.refreshAll(this);',
    '    }',
    '}'
  ].join('\n'));
  fs.writeFileSync(maPath, ma);
}

// AndroidManifest: declara o widget
const mfPath = path.join(APP, 'AndroidManifest.xml');
let mf = fs.readFileSync(mfPath, 'utf8');
if (!mf.includes('.LalWidget')) {
  must(mf.includes('</application>'), 'AndroidManifest sem </application>');
  mf = mf.replace('</application>', [
    '    <receiver android:name=".LalWidget" android:exported="false" android:label="Peão Passado">',
    '        <intent-filter>',
    '            <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />',
    '        </intent-filter>',
    '        <meta-data android:name="android.appwidget.provider" android:resource="@xml/lal_widget_info" />',
    '    </receiver>',
    '</application>'
  ].join('\n        '));
  fs.writeFileSync(mfPath, mf);
}
console.log('android-native: widget e ponte adicionados');
