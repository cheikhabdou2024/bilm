import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);
  private readonly orchestratorUrl = process.env.ORCHESTRATOR_URL || 'http://localhost:8000';

  constructor(private readonly httpService: HttpService) {}

  getHello(): string {
    return 'BIM AI Gateway is online';
  }

  async checkOrchestratorHealth() {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.orchestratorUrl}/health`),
      );
      return response.data;
    } catch (error) {
      this.logger.error('Failed to connect to Orchestrator', error.stack);
      return { status: 'down', error: error.message };
    }
  }
}
