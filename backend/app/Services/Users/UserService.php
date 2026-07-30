<?php

namespace App\Services\Users;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class UserService
{
    private const SORTABLE_COLUMNS = [
        'login',
        'is_signed_in',
        'file_count',
        'file_size',
    ];

    private const FILTERABLE_COLUMNS = [
        'login',
        'is_signed_in',
        'file_count',
        'file_size',
    ];

    /**
     * @param  list<array{field: string, operator: string, value: string}>  $filters
     */
    public function listPaginated(
        int $page,
        int $perPage,
        string $sort,
        string $direction,
        array $filters,
    ): LengthAwarePaginator {
        $query = User::query()
            ->select('users.id', 'users.login')
            ->withCount('documents as file_count')
            ->selectRaw(
                'COALESCE((SELECT SUM(size) FROM documents WHERE documents.user_id = users.id), 0) as file_size'
            )
            ->selectRaw(
                'EXISTS(
                    SELECT 1 FROM personal_access_tokens
                    WHERE personal_access_tokens.tokenable_id = users.id
                    AND personal_access_tokens.tokenable_type = ?
                    AND (
                        personal_access_tokens.expires_at IS NULL
                        OR personal_access_tokens.expires_at > ?
                    )
                ) as is_signed_in',
                [User::class, now()],
            );

        foreach ($filters as $filter) {
            $field = $filter['field'];
            if (! in_array($field, self::FILTERABLE_COLUMNS, true)) {
                continue;
            }

            $this->applyFilter($query, $field, $filter['operator'], $filter['value']);
        }

        $sortColumn = in_array($sort, self::SORTABLE_COLUMNS, true) ? $sort : 'login';
        $sortDirection = $direction === 'desc' ? 'desc' : 'asc';

        if ($sortColumn === 'login') {
            $query->orderBy('users.login', $sortDirection);
        } else {
            $query->orderBy($sortColumn, $sortDirection);
        }

        $paginator = $query->paginate(perPage: $perPage, page: $page);

        $paginator->getCollection()->transform(function (User $user): array {
            return [
                'id' => $user->id,
                'login' => $user->login,
                'is_signed_in' => (bool) $user->is_signed_in,
                'file_count' => (int) $user->file_count,
                'file_size' => (int) $user->file_size,
            ];
        });

        return $paginator;
    }

    private function applyFilter(
        Builder $query,
        string $field,
        string $operator,
        string $value,
    ): void {
        if ($field === 'login') {
            if ($operator === 'eq') {
                $query->where('users.login', $value);
            } else {
                $escaped = addcslashes($value, '%_\\');
                $query->where('users.login', 'like', '%'.$escaped.'%');
            }

            return;
        }

        if ($field === 'is_signed_in') {
            $signedIn = in_array(strtolower($value), ['1', 'true', 'yes'], true);
            $this->applySignedInFilter($query, $signedIn);

            return;
        }

        if ($field === 'file_count' && is_numeric($value)) {
            $count = (int) $value;
            if ($operator === 'eq') {
                $query->has('documents', '=', $count);
            }

            return;
        }

        if ($field === 'file_size' && is_numeric($value)) {
            $size = (int) $value;
            if ($operator === 'eq') {
                $query->whereRaw(
                    'COALESCE((SELECT SUM(size) FROM documents WHERE documents.user_id = users.id), 0) = ?',
                    [$size],
                );
            }
        }
    }

    private function applySignedInFilter(Builder $query, bool $signedIn): void
    {
        $tokenConstraint = function (Builder $tokenQuery): void {
            $tokenQuery->where(function (Builder $expiryQuery): void {
                $expiryQuery->whereNull('expires_at')
                    ->orWhere('expires_at', '>', now());
            });
        };

        if ($signedIn) {
            $query->whereHas('tokens', $tokenConstraint);
        } else {
            $query->whereDoesntHave('tokens', $tokenConstraint);
        }
    }
}
