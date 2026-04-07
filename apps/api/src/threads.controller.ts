import { Body, Controller, Get, Headers, NotFoundException, Param, Post } from '@nestjs/common';
import { messageInputSchema, type MessageInput } from '@freelancer/shared';
import { requireUser } from './current-user.js';
import { marketplaceService } from './marketplace-service.js';

@Controller('/api/v1')
export class ThreadsController {
  @Get('/threads')
  async listThreads(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    return marketplaceService.listThreadsForUser(user.id);
  }

  @Get('/threads/:threadId/messages')
  async listMessages(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Param('threadId') threadId: string,
  ) {
    await requireUser(marketplaceService, userId, authorization);
    const thread = await marketplaceService.getThread(threadId);
    if (!thread) {
      throw new NotFoundException('Thread not found');
    }
    return marketplaceService.listMessages(threadId);
  }

  @Post('/threads/:threadId/messages')
  async createMessage(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Param('threadId') threadId: string,
    @Body() body: MessageInput,
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    return marketplaceService.createMessage(user.id, threadId, messageInputSchema.parse(body));
  }
}
