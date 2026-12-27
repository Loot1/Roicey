import type { ReactNode } from 'react'

export type DocsTableColumn<Row> = {
    key: string
    header: ReactNode
    headerClassName?: string
    cellClassName?: string
    render: (row: Row) => ReactNode
}

type DocsTableProps<Row> = {
    columns: DocsTableColumn<Row>[]
    rows: Row[]
    rowKey?: (row: Row, index: number) => string
}

export function DocsTable<Row>({
    columns,
    rows,
    rowKey,
}: DocsTableProps<Row>) {
    return (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full text-left text-[15px]">
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th key={column.key} scope="col" className={`eyebrow border-b border-line bg-inset px-5 py-3.5 text-xs text-muted ${column.headerClassName ?? ''}`}>
                                {column.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, rowIndex) => (
                        <tr className="border-rule not-last:border-b" key={rowKey ? rowKey(row, rowIndex) : rowIndex}>
                            {columns.map((column) => (
                                <td key={column.key} className={`px-5 py-4 text-soft ${column.cellClassName ?? ''}`}>
                                    {column.render(row)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}