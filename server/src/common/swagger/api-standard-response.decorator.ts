import { applyDecorators, Type } from '@nestjs/common';
import { ApiResponse, getSchemaPath, ApiExtraModels } from '@nestjs/swagger';
import { StandardResponse } from '../interceptors/api-response.interceptor';

export const ApiStandardResponse = <DataDto extends Type<unknown>>(
  dataDto: DataDto,
  status = 200,
) =>
  applyDecorators(
    ApiExtraModels(StandardResponse, dataDto),
    ApiResponse({
      status,
      schema: {
        allOf: [
          { $ref: getSchemaPath(StandardResponse) },
          {
            required: ['data'],
            properties: {
              data: {
                $ref: getSchemaPath(dataDto),
              },
            },
          },
        ],
      },
    }),
  );
