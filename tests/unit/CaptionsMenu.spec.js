import { vi, describe, test, expect } from 'vitest'
import { mount, shallowMount } from '@vue/test-utils'
import vuetify from '@/test/plugins/vuetify'
import CaptionsMenu from '../../src/components/Media/CaptionsMenu.vue'
import { defaultMocks } from '../mocks'

// Mock VTTCue since it doesn't exist for cli unit tests
const VTTCue = vi.fn().mockImplementation()

describe('CaptionsMenu', () => {
    test('CaptionsMenu is a Vue instance', () => {
        const wrapper = shallowMount(CaptionsMenu, {
            mocks: defaultMocks,
            props: {
                modelValue: {},
            },
        })
        expect(wrapper.vm).toBeTruthy()
    })

    test('CaptionsMenu props value as Object', () => {
        const wrapper = shallowMount(CaptionsMenu, {
            mocks: defaultMocks,
            props: {
                modelValue: {
                    0: new VTTCue(0, 0.5, 'first'),
                    1: new VTTCue(0.6, 1, 'second'),
                    2: new VTTCue(1.1, 2, 'third'),
                },
            },
        })
        expect(wrapper.vm).toBeTruthy()
        expect(wrapper.vm.captions).toBeTruthy()
    })

    test('CaptionsMenu props modelValue as Array', () => {
        const wrapper = shallowMount(CaptionsMenu, {
            mocks: defaultMocks,
            props: {
                modelValue: [
                    new VTTCue(0, 0.5, 'first'),
                    new VTTCue(0.6, 1, 'second'),
                    new VTTCue(1.1, 2, 'third'),
                ],
            },
        })
        expect(wrapper.vm).toBeTruthy()
        expect(wrapper.vm.captions).toBeTruthy()
    })

    describe('caption search', () => {
        function mountMenu(text, rawText) {
            return mount(CaptionsMenu, {
                props: {
                    modelValue: {
                        cues: [{ text, rawText, startTime: 0, endTime: 1 }],
                    },
                },
            })
        }

        test('highlights every match in both views and preserves case', async () => {
            const wrapper = mountMenu('Hello, HELLO and hello')
            await wrapper.get('#captions-search').setValue('hello')

            for (const expanded of [false, true]) {
                await wrapper.setProps({ expanded })
                const marks = wrapper.findAll('.caption-text mark')
                expect(marks.map((mark) => mark.text())).toEqual([
                    'Hello',
                    'HELLO',
                    'hello',
                ])
            }
        })

        test.each([
            ['(test)', 'test'],
            ['a+b', 'aaab'],
            ['foo.bar', 'fooxbar'],
            ['[', 'x'],
            ['\\', 'x'],
        ])('matches %s literally', async (term, other) => {
            const wrapper = mountMenu(other + ' ' + term)
            await wrapper.get('#captions-search').setValue(term)

            const marks = wrapper.findAll('.caption-text mark')
            expect(marks.map((mark) => mark.text())).toEqual([term])
        })

        test.each(['', null, undefined, '   '])(
            'restores the original caption when search becomes %j',
            async (search) => {
                const wrapper = mountMenu('Hello')
                await wrapper.get('#captions-search').setValue('hello')
                expect(wrapper.get('.caption-text mark').text()).toBe('Hello')

                await wrapper.setData({ search })
                const caption = wrapper.get('.caption-text')
                expect(caption.text()).toBe('Hello')
                expect(caption.find('mark').exists()).toBe(false)
            },
        )

        test('highlights text without changing tags or attributes', async () => {
            const wrapper = mountMenu('italic', '<i title="i > i">italic</i>')
            await wrapper.get('#captions-search').setValue('i')

            const italic = wrapper.get('.caption-text i')
            expect(italic.attributes('title')).toBe('i > i')
            expect(italic.element.innerHTML).toBe(
                '<mark>i</mark>tal<mark>i</mark>c',
            )
        })
    })

    test('CaptionsMenu props modelValue as Boolean aka invalid type', () => {
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation()
        shallowMount(CaptionsMenu, {
            mocks: defaultMocks,
            props: {
                modelValue: true,
            },
        })
    })
})
