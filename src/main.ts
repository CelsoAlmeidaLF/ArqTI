import { bootstrapApplication } from '@angular/platform-browser';
import { configuracaoAplicacao } from './app/app.config';
import { AplicacaoArqTiComponent } from './app/presentation/AplicacaoArqTi.component';

bootstrapApplication(AplicacaoArqTiComponent, configuracaoAplicacao).catch((erro) => console.error(erro));
