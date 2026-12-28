import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AiService {
  private aiApiUrl: string;

  constructor(private configService: ConfigService) {
    this.aiApiUrl = this.configService.get<string>('AI_API_URL');
  }

  async generateImage(prompt: string) {
    // If an external AI API URL is configured, call it
    if (this.aiApiUrl) {
      return this.callExternalApi(prompt);
    }

    // Mock response for development
    return this.mockGenerate(prompt);
  }

  private async callExternalApi(prompt: string) {
    const apiKey = this.configService.get<string>('AI_API_KEY');

    const response = await fetch(this.aiApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      throw new Error(`AI API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  }

  private mockGenerate(prompt: string) {
    // Mock AI generation response for development/testing
    const mockId = Math.random().toString(36).substring(2, 10);
    return {
      images: [
        {
          url: `https://placeholder.artivault.dev/ai/${mockId}-1.png`,
          prompt,
        },
        {
          url: `https://placeholder.artivault.dev/ai/${mockId}-2.png`,
          prompt,
        },
      ],
      prompt,
      generated_at: new Date().toISOString(),
    };
  }
}
