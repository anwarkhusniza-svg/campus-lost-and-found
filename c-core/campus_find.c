#include "campus_find.h"

#include <string.h>

int linear_search_code(const Barang records[], int count, const char code[]) {
    int index;

    if (records == NULL || code == NULL || count <= 0) {
        return -1;
    }

    for (index = 0; index < count; index++) {
        if (strcmp(records[index].code, code) == 0) {
            return index;
        }
    }

    return -1;
}

void bubble_sort_name(Barang records[], int count) {
    int end;

    if (records == NULL || count < 2) {
        return;
    }

    for (end = count - 1; end > 0; end--) {
        int index;
        int swapped = 0;

        for (index = 0; index < end; index++) {
            if (strcmp(records[index].name, records[index + 1].name) > 0) {
                Barang temporary = records[index];
                records[index] = records[index + 1];
                records[index + 1] = temporary;
                swapped = 1;
            }
        }

        if (!swapped) {
            break;
        }
    }
}

