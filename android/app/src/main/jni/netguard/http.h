#ifndef NETGUARD_PROXY_HTTP_H
#define NETGUARD_PROXY_HTTP_H

#include <stdint.h>

int get_header(const char *header, const char *data, size_t data_len, char *value);
int next_header(const char **data, size_t *len);
uint8_t *find_data(uint8_t *data, size_t data_len, char *value);

uint8_t *patch_http_url(uint8_t *data, size_t *data_len);
void parse_http_header(uint8_t *data, size_t *data_len, char *hostname);

#endif //NETGUARD_PROXY_TLS_H

