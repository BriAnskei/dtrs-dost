import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { DocumentTrackingTokenService } from "../service/document-tracking-token.service";

@Controller("document-tracking-token")
export class DocumentTrackingTokenControler {
  constructor(private readonly trackingTokenService: DocumentTrackingTokenService) {}

  @Post("tokens")
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body("documentFileId") documentFileId: string,
  ): Promise<{ token: string }> {
    const token = await this.trackingTokenService.create(documentFileId);

    return { token };
  }
}
